import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpMembershipAdapter } from "./membership.client";
import { toMembershipErrorCode } from "./membership-error-mapping";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function record(overrides: Record<string, unknown> = {}) {
  return {
    membershipId: "mem-1",
    personId: "per-1",
    communityId: "com-1",
    status: "ACTIVE",
    role: "OWNER",
    unitCode: "A-101",
    lastVerdict: "MATCH",
    lastSnapshotRef: null,
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpMembershipAdapter.roster", () => {
  it("hace GET /memberships?communityId= y valida registros", async () => {
    const fetchMock = vi.fn(async () => jsonResponse([record()], 200));
    vi.stubGlobal("fetch", fetchMock);

    const roster = await new HttpMembershipAdapter().roster("com-1");

    expect(roster).toHaveLength(1);
    expect(roster[0]?.membershipId).toBe("mem-1");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/memberships?communityId=com-1")).toBe(true);
    expect(init.method ?? "GET").not.toBe("POST");
  });

  it("rechaza roles fuera del set cerrado del backend", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse([record({ role: "VOTER" })], 200)),
    );

    await expect(new HttpMembershipAdapter().roster("com-1")).rejects.toThrow();
  });
});

describe("HttpMembershipAdapter.judgeEligibility", () => {
  it("hace POST /memberships/judge-eligibility y nunca 404", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(
        { eligible: false, snapshotRef: "snap-1", standingObserved: "NOT_A_MEMBER" },
        200,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const answer = await new HttpMembershipAdapter().judgeEligibility({
      personId: "per-9",
      communityId: "com-1",
    });

    expect(answer).toEqual({
      eligible: false,
      snapshotRef: "snap-1",
      standingObserved: "NOT_A_MEMBER",
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/memberships/judge-eligibility")).toBe(true);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(
      JSON.stringify({ personId: "per-9", communityId: "com-1" }),
    );
  });
});

describe("HttpMembershipAdapter.register", () => {
  it("hace POST /memberships con el par y devuelve el registro", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(record(), 201)));

    const outcome = await new HttpMembershipAdapter().register({
      personId: "per-1",
      communityId: "com-1",
    });

    expect(outcome).toEqual({ ok: true, value: expect.objectContaining({ membershipId: "mem-1" }) });
  });

  it("409 de par duplicado es ALREADY_MEMBER", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "Pair already covered", statusCode: 409 }, 409),
      ),
    );

    const outcome = await new HttpMembershipAdapter().register({
      personId: "per-1",
      communityId: "com-1",
    });

    expect(outcome).toEqual({ ok: false, code: "ALREADY_MEMBER" });
  });
});

describe("HttpMembershipAdapter transitions", () => {
  it("suspend hace POST /memberships/:id/suspend con reason", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(record({ status: "SUSPENDED" }), 200),
    );
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpMembershipAdapter().suspend("mem-1", {
      reason: "cuotas impagas",
    });

    expect(outcome.ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/memberships/mem-1/suspend")).toBe(true);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({ reason: "cuotas impagas" }));
  });

  it("assignRole hace PATCH con el rol del set cerrado", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(record({ role: "PRESIDENT" }), 200),
    );
    vi.stubGlobal("fetch", fetchMock);

    await new HttpMembershipAdapter().assignRole("mem-1", "PRESIDENT");

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/memberships/mem-1/role")).toBe(true);
    expect(init.method).toBe("PATCH");
  });

  it("getById 404 es null, no excepción", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "Unknown membership", statusCode: 404 }, 404),
      ),
    );

    await expect(
      new HttpMembershipAdapter().getById("mem-x"),
    ).resolves.toBeNull();
  });
});

describe("toMembershipErrorCode", () => {
  it("mapea 404/409/422/red a códigos de dominio", () => {
    expect(toMembershipErrorCode(404, "Membership not found")).toBe("NOT_FOUND");
    expect(toMembershipErrorCode(403, "Forbidden")).toBe("NOT_ALLOWED");
    expect(toMembershipErrorCode(409, "Role requires ACTIVE")).toBe(
      "ROLE_REQUIRES_ACTIVE",
    );
    expect(toMembershipErrorCode(409, "Terminal")).toBe("TERMINAL");
    expect(toMembershipErrorCode(409, "Illegal transition")).toBe(
      "ILLEGAL_TRANSITION",
    );
    expect(toMembershipErrorCode(422, "Community not accepting")).toBe(
      "COMMUNITY_CLOSED",
    );
    expect(toMembershipErrorCode(0, "NETWORK_ERROR")).toBe("UNAVAILABLE");
    expect(toMembershipErrorCode(500, "HTTP_500")).toBe("UNAVAILABLE");
  });
});
