import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpCommunityAdapter } from "./community.client";

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HttpCommunityAdapter.standing", () => {
  it("hace GET /communities/:id/standing y valida la respuesta", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(
        {
          standing: "ACTIVE",
          acceptsMembers: true,
          acceptsProposals: true,
        },
        200,
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      new HttpCommunityAdapter().standing("com-1"),
    ).resolves.toEqual({
      standing: "ACTIVE",
      acceptsMembers: true,
      acceptsProposals: true,
    });
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url.endsWith("/communities/com-1/standing")).toBe(true);
  });

  it("comunidad desconocida (404), cuerpo inválido o fallo son null (fail-open)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "unknown", statusCode: 404 }, 404),
      ),
    );
    await expect(
      new HttpCommunityAdapter().standing("nadie"),
    ).resolves.toEqual(null);

    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ raro: 1 }, 200)));
    await expect(
      new HttpCommunityAdapter().standing("com-1"),
    ).resolves.toEqual(null);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({ message: "boom", statusCode: 500 }, 500),
      ),
    );
    await expect(
      new HttpCommunityAdapter().standing("com-1"),
    ).resolves.toEqual(null);
  });
});
