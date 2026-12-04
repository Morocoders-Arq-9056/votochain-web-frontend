// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "votochain-mock-"));
  process.env.MOCK_DB_DIR = dir;
  process.env.MOCK_DB_FILE = ".mock-db.test.json";
  delete process.env.VITEST;
  vi.resetModules();
});

afterEach(() => {
  process.env.VITEST = "true";
  delete process.env.MOCK_DB_DIR;
  delete process.env.MOCK_DB_FILE;
  vi.resetModules();
  rmSync(dir, { recursive: true, force: true });
});

async function freshDb() {
  return import("./fake-db");
}

/**
 * La mini-base en archivo sobrevive a un "reinicio" (módulo recargado con
 * la memoria vacía): lo guardado antes se relee del disco.
 */
describe("fake file persistence", () => {
  it("register sobrevive a recargar el módulo", async () => {
    const first = await freshDb();
    const registered = await new (
      await import("./auth.fake")
    ).FakeAuthAdapter().register({
      email: "persistente@example.pe",
      password: "Segura-12345",
      acceptedPolicyVersion: "v1",
    });
    expect(registered.ok).toBe(true);
    expect((await first.getFakeDb()).users.map((u) => u.email)).toContain(
      "persistente@example.pe",
    );

    // "Reinicio": memoria vacía, mismo archivo en disco.
    vi.resetModules();
    const second = await freshDb();
    expect((await second.getFakeDb()).users.map((u) => u.email)).toContain(
      "persistente@example.pe",
    );
  });

  it("resetFakeDb vuelve al seed en disco", async () => {
    const first = await freshDb();
    await first.resetFakeDb();
    vi.resetModules();
    const second = await freshDb();
    expect(
      (await second.getFakeDb()).users.map((u) => u.email),
    ).not.toContain("persistente@example.pe");
    expect((await second.getFakeDb()).users.length).toBeGreaterThan(0);
  });
});
