import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpProposalAdapter } from "./proposal.client";
import { toProposalErrorCode } from "./proposal-error-mapping";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function resource(overrides: Record<string, unknown> = {}) {
  return {
    proposalId: "prop-1",
    communityId: "com-1",
    status: "OPEN",
    options: ["SI", "NO", "ABSTENCION"],
    quorum: { threshold: 0.5, basis: "activos" },
    tally: null,
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpProposalAdapter.draft", () => {
  it("hace POST /proposals con communityId+options", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(resource(), 201));
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpProposalAdapter().draft({
      communityId: "com-1",
      options: ["SI", "NO"],
    });

    expect(outcome.ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/proposals")).toBe(true);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(
      JSON.stringify({ communityId: "com-1", options: ["SI", "NO"] }),
    );
  });
});

describe("HttpProposalAdapter.open", () => {
  it("hace POST /proposals/:id/open sin body", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(resource(), 200));
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpProposalAdapter().open("prop-1");

    expect(outcome.ok).toBe(true);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/proposals/prop-1/open")).toBe(true);
    expect(init.method).toBe("POST");
  });

  it("404 es NOT_FOUND", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "Unknown proposal", statusCode: 404 }, 404),
      ),
    );

    const outcome = await new HttpProposalAdapter().open("prop-x");

    expect(outcome).toEqual({ ok: false, code: "NOT_FOUND" });
  });
});

describe("HttpProposalAdapter.list/getById", () => {
  it("lista filtra por comunidad y estado", async () => {
    const fetchMock = vi.fn(async () => jsonResponse([resource()], 200));
    vi.stubGlobal("fetch", fetchMock);

    const list = await new HttpProposalAdapter().list({
      communityId: "com-1",
      status: "OPEN",
    });

    expect(list).toHaveLength(1);
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toContain("/proposals?");
    expect(url).toContain("communityId=com-1");
    expect(url).toContain("status=OPEN");
  });

  it("getById 404 es null", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "Unknown proposal", statusCode: 404 }, 404),
      ),
    );

    await expect(
      new HttpProposalAdapter().getById("prop-x"),
    ).resolves.toBeNull();
  });

  it("rechaza estados fuera del ciclo DRAFT→OPEN→CLOSED→TALLIED", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse([resource({ status: "VIVA" })], 200)),
    );

    await expect(
      new HttpProposalAdapter().list({ communityId: "com-1" }),
    ).rejects.toThrow();
  });
});

describe("toProposalErrorCode", () => {
  it("mapea 404/red a códigos de dominio", () => {
    expect(toProposalErrorCode(404)).toBe("NOT_FOUND");
    expect(toProposalErrorCode(403)).toBe("NOT_ALLOWED");
    expect(toProposalErrorCode(0)).toBe("UNAVAILABLE");
    expect(toProposalErrorCode(500)).toBe("UNAVAILABLE");
  });
});
