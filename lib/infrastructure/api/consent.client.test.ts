import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpConsentAdapter } from "./consent.client";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function state(overrides: Record<string, unknown> = {}) {
  return {
    granted: true,
    policyVersion: "v1",
    since: "2026-02-12T10:05:00.000Z",
    standing: "GRANTED",
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpConsentAdapter.grant", () => {
  it("hace POST /consents con personId+scope+policyVersion", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(state(), 201));
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpConsentAdapter().grant({
      personId: "per-1",
      scope: "EMAIL_NOTIFICATIONS",
      policyVersion: "v1",
    });

    expect(outcome).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/consents")).toBe(true);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(
      JSON.stringify({
        personId: "per-1",
        scope: "EMAIL_NOTIFICATIONS",
        policyVersion: "v1",
      }),
    );
  });

  it("409 ya otorgado es éxito, no fallo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "Consent already granted", statusCode: 409 }, 409),
      ),
    );

    const outcome = await new HttpConsentAdapter().grant({
      personId: "per-1",
      scope: "EMAIL_NOTIFICATIONS",
      policyVersion: "v1",
    });

    expect(outcome).toEqual({ ok: true });
  });

  it("red caída es UNAVAILABLE", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    );

    const outcome = await new HttpConsentAdapter().grant({
      personId: "per-1",
      scope: "EMAIL_NOTIFICATIONS",
      policyVersion: "v1",
    });

    expect(outcome).toEqual({ ok: false, code: "UNAVAILABLE" });
  });
});

describe("HttpConsentAdapter.state/revoke", () => {
  it("lee GET /consents/state?personId&scope", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(state(), 200));
    vi.stubGlobal("fetch", fetchMock);

    const result = await new HttpConsentAdapter().state({
      personId: "per-1",
      scope: "BIOMETRIC_PROCESSING",
    });

    expect(result).toEqual(state());
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toContain("/consents/state?");
    expect(url).toContain("personId=per-1");
    expect(url).toContain("scope=BIOMETRIC_PROCESSING");
  });

  it("revoca con POST /consents/:scope/revoke", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({}, 200));
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpConsentAdapter().revoke({
      personId: "per-1",
      scope: "EMAIL_NOTIFICATIONS",
    });

    expect(outcome).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/consents/EMAIL_NOTIFICATIONS/revoke")).toBe(true);
    expect(init.method).toBe("POST");
  });
});
