import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpErasureAdapter } from "./erasure.client";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpErasureAdapter.submit", () => {
  it("hace POST /erasure-requests con personId y devuelve el id (202)", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ id: "ers-1" }, 202),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      new HttpErasureAdapter().submit("per-1"),
    ).resolves.toEqual({ ok: true, requestId: "ers-1" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/erasure-requests")).toBe(true);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({ personId: "per-1" }));
  });

  it("409 con solicitud abierta es ALREADY_OPEN", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          { message: "erasure already open", statusCode: 409 },
          409,
        ),
      ),
    );

    await expect(
      new HttpErasureAdapter().submit("per-1"),
    ).resolves.toEqual({ ok: false, code: "ALREADY_OPEN" });
  });

  it("500 es UNAVAILABLE y cuerpo inválido es UNEXPECTED", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "boom", statusCode: 500 }, 500),
      ),
    );
    await expect(
      new HttpErasureAdapter().submit("per-1"),
    ).resolves.toEqual({ ok: false, code: "UNAVAILABLE" });

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ raro: 1 }, 202)));
    await expect(
      new HttpErasureAdapter().submit("per-1"),
    ).resolves.toEqual({ ok: false, code: "UNEXPECTED" });
  });
});

describe("HttpErasureAdapter.confirm", () => {
  it("hace POST /erasure-requests/:id/confirm", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({}, 200));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      new HttpErasureAdapter().confirm("ers-1"),
    ).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/erasure-requests/ers-1/confirm")).toBe(true);
    expect(init.method).toBe("POST");
  });

  it("404 es NOT_FOUND", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "not found", statusCode: 404 }, 404),
      ),
    );
    await expect(
      new HttpErasureAdapter().confirm("nadie"),
    ).resolves.toEqual({ ok: false, code: "NOT_FOUND" });
  });
});

describe("HttpErasureAdapter.standing", () => {
  it("hace GET /erasure-requests/standing?personId= y valida", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(
        {
          standing: "AWAITING_CONFIRMATIONS",
          pending: ["biometric"],
          confirmed: ["membership"],
        },
        200,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      new HttpErasureAdapter().standing("per-1"),
    ).resolves.toEqual({
      standing: "AWAITING_CONFIRMATIONS",
      pending: ["biometric"],
      confirmed: ["membership"],
    });
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toContain("/erasure-requests/standing?personId=per-1");
  });

  it("cuerpo inválido degrada a NONE", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ raro: 1 }, 200)));
    await expect(
      new HttpErasureAdapter().standing("per-1"),
    ).resolves.toEqual({ standing: "NONE", pending: [], confirmed: [] });
  });
});
