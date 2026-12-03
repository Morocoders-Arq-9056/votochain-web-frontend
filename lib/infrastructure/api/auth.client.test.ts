import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpAuthAdapter } from "./auth.client";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpAuthAdapter.changePassword", () => {
  it("hace PATCH a /users/:id/secret solo con newSecret", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ userId: "usr-1", standing: "ACTIVE" }, 200),
    );
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpAuthAdapter().changePassword(
      "usr-1",
      "nuevo-secreto",
    );

    expect(outcome).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/users/usr-1/secret")).toBe(true);
    expect(init.method).toBe("PATCH");
    expect(init.body).toBe(JSON.stringify({ newSecret: "nuevo-secreto" }));
  });

  it("404 del back es ok:false, no excepción", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "User not found", statusCode: 404 }, 404),
      ),
    );

    await expect(
      new HttpAuthAdapter().changePassword("nadie", "x"),
    ).resolves.toEqual({ ok: false });
  });
});

describe("HttpAuthAdapter.changeEmail", () => {
  it("hace PATCH a /users/:id/email con newEmail", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({}, 200));
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpAuthAdapter().changeEmail({
      userId: "usr-1",
      email: "grace@votachain.dev",
    });

    expect(outcome).toEqual({ ok: true, email: "grace@votachain.dev" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/users/usr-1/email")).toBe(true);
    expect(init.method).toBe("PATCH");
    expect(init.body).toBe(
      JSON.stringify({ newEmail: "grace@votachain.dev" }),
    );
  });

  it("409 con dirección ocupada es DUPLICATE", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          { message: "address already held", statusCode: 409 },
          409,
        ),
      ),
    );

    await expect(
      new HttpAuthAdapter().changeEmail({
        userId: "usr-1",
        email: "ada@votachain.dev",
      }),
    ).resolves.toEqual({ ok: false, code: "DUPLICATE" });
  });

  it("400 es INVALID_EMAIL y 500 es UNAVAILABLE", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "Malformed email", statusCode: 400 }, 400),
      ),
    );
    await expect(
      new HttpAuthAdapter().changeEmail({ userId: "usr-1", email: "x" }),
    ).resolves.toEqual({ ok: false, code: "INVALID_EMAIL" });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "boom", statusCode: 500 }, 500),
      ),
    );
    await expect(
      new HttpAuthAdapter().changeEmail({
        userId: "usr-1",
        email: "grace@votachain.dev",
      }),
    ).resolves.toEqual({ ok: false, code: "UNAVAILABLE" });
  });
});

describe("HttpAuthAdapter.outsideIdentities", () => {
  it("hace GET a /users/:id/outside-identities y devuelve proveedores", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse([{ provider: "auth0" }], 200),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      new HttpAuthAdapter().outsideIdentities("usr-1"),
    ).resolves.toEqual(["auth0"]);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/users/usr-1/outside-identities")).toBe(true);
    expect(init.method ?? "GET").toBe("GET");
  });

  it("404 (sin usuario) es lista vacía y cuerpo inválido también", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "user not found", statusCode: 404 }, 404),
      ),
    );
    await expect(
      new HttpAuthAdapter().outsideIdentities("nadie"),
    ).resolves.toEqual([]);

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ raro: 1 }, 200)));
    await expect(
      new HttpAuthAdapter().outsideIdentities("usr-1"),
    ).resolves.toEqual([]);
  });

  it("500 propaga el error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "boom", statusCode: 500 }, 500),
      ),
    );
    await expect(
      new HttpAuthAdapter().outsideIdentities("usr-1"),
    ).rejects.toBeInstanceOf(Error);
  });
});

describe("HttpAuthAdapter.unlinkOutside", () => {
  it("hace DELETE a /users/:id/outside-identities/:provider", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({}, 200));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      new HttpAuthAdapter().unlinkOutside("usr-1", "auth0"),
    ).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url.endsWith("/users/usr-1/outside-identities/auth0")).toBe(true);
    expect(init.method).toBe("DELETE");
  });

  it("404 o 409 sin prueba es NOT_LINKED; 500 es UNAVAILABLE", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "user not found", statusCode: 404 }, 404),
      ),
    );
    await expect(
      new HttpAuthAdapter().unlinkOutside("nadie", "auth0"),
    ).resolves.toEqual({ ok: false, code: "NOT_LINKED" });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          { message: "outside proof not held", statusCode: 409 },
          409,
        ),
      ),
    );
    await expect(
      new HttpAuthAdapter().unlinkOutside("usr-1", "auth0"),
    ).resolves.toEqual({ ok: false, code: "NOT_LINKED" });

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "boom", statusCode: 500 }, 500),
      ),
    );
    await expect(
      new HttpAuthAdapter().unlinkOutside("usr-1", "auth0"),
    ).resolves.toEqual({ ok: false, code: "UNAVAILABLE" });
  });
});

describe("HttpAuthAdapter.login", () => {
  it("LOCAL envía email+password sin proofKind", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(
        {
          userId: "usr-1",
          personId: "per-1",
          email: "ada@votachain.dev",
          emailVerified: true,
          standing: "ACTIVE",
          session: "SESSION_OPEN",
          roles: ["USER"],
          outsideProver: null,
        },
        200,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const outcome = await new HttpAuthAdapter().login({
      email: "ada@votachain.dev",
      password: "S3gura-Acceso-2026",
      proofKind: "LOCAL",
    });

    expect(outcome).toEqual({
      ok: true,
      userId: "usr-1",
      personId: "per-1",
    });
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(init.body).toBe(
      JSON.stringify({
        email: "ada@votachain.dev",
        password: "S3gura-Acceso-2026",
      }),
    );
  });

  it("401 del back es INVALID_CREDENTIALS", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          { message: "invalid credentials", statusCode: 401 },
          401,
        ),
      ),
    );

    await expect(
      new HttpAuthAdapter().login({
        email: "ada@votachain.dev",
        password: "otra",
        proofKind: "LOCAL",
      }),
    ).resolves.toEqual({ ok: false, code: "INVALID_CREDENTIALS" });
  });
});
