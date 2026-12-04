// MOCK-ONLY: persistencia del mock separada por backend.
// - `file`: `.mock-db.json` local (dev, tests). Comportamiento original.
// - `redis`: Upstash/Vercel KV vía REST (prod serverless, compartido).
// Solo servidor: ningún componente lo importa directo, todo pasa por
// server actions -> `*.fake.ts` -> `fake-db.ts`.
import type { FakeDbShape } from "@/lib/infrastructure/api/fake-db";

export const MOCK_DB_REDIS_KEY = "votochain:mock-db:v3";

export type MockBackend = "file" | "redis";

function isBuildPhase(): boolean {
  return (
    typeof process !== "undefined" &&
    (process.env.NEXT_PHASE === "phase-production-build" ||
      process.env.VITEST === "true" ||
      process.env.VITEST === "1")
  );
}

type NodeDeps = {
  fs: typeof import("node:fs");
  path: typeof import("node:path");
};

function nodeDeps(): NodeDeps | null {
  if (typeof window !== "undefined") return null;
  if (typeof process === "undefined") return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require("node:fs") as typeof import("node:fs");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("node:path") as typeof import("node:path");
    return { fs, path };
  } catch {
    return null;
  }
}

/** Backend activo. Default `file` para no cambiar el flujo local. */
export function resolveMockBackend(): MockBackend {
  const raw =
    process.env.MOCK_DB_BACKEND ??
    process.env.NEXT_PUBLIC_MOCK_DB_BACKEND ??
    "file";
  return raw === "redis" ? "redis" : "file";
}

/** URL + token REST. Acepta nombres Vercel KV y Upstash directo. */
export function resolveRedisConfig(): { url: string; token: string } | null {
  if (typeof process === "undefined") return null;
  const url =
    process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? null;
  const token =
    process.env.KV_REST_API_TOKEN ??
    process.env.UPSTASH_REDIS_REST_TOKEN ??
    null;
  if (!url || !token) return null;
  return { url, token };
}

/** Ruta del archivo-disco. `null` = no persistir (tests, build, navegador). */
export function mockDbFilePath(): string | null {
  const deps = nodeDeps();
  if (!deps || isBuildPhase()) return null;
  // En backend redis el disco serverless es efímero: no leer ni escribir.
  if (resolveMockBackend() === "redis") return null;
  const dir = process.env.MOCK_DB_DIR ?? process.cwd();
  return deps.path.join(
    /*turbopackIgnore: true*/ dir,
    process.env.MOCK_DB_FILE ?? ".mock-db.json",
  );
}

function isValidDb(value: unknown): value is FakeDbShape {
  const db = value as FakeDbShape | null;
  const version = db?.version as number | undefined;
  return (
    !!db &&
    (version === 1 || version === 2 || version === 3) &&
    Array.isArray(db?.users) &&
    Array.isArray(db?.memberships)
  );
}

function parseDb(raw: string): FakeDbShape | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValidDb(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Lee `.mock-db.json` (sync, solo dev/tests). */
export function loadFromFile(): FakeDbShape | null {
  const file = mockDbFilePath();
  if (!file) return null;
  const deps = nodeDeps();
  if (!deps) return null;
  try {
    const raw = deps.fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8");
    return parseDb(raw);
  } catch {
    return null;
  }
}

/** Escritura atómica (tmp + rename). Best-effort en serverless. */
export function saveToFile(db: FakeDbShape): void {
  const file = mockDbFilePath();
  if (!file) return;
  const deps = nodeDeps();
  if (!deps) return;
  try {
    deps.fs.mkdirSync(/*turbopackIgnore: true*/ deps.path.dirname(file), {
      recursive: true,
    });
    const tmp = `${file}.${process.pid}.tmp`;
    deps.fs.writeFileSync(
      /*turbopackIgnore: true*/ tmp,
      JSON.stringify(db, null, 2),
      "utf8",
    );
    deps.fs.renameSync(
      /*turbopackIgnore: true*/ tmp,
      /*turbopackIgnore: true*/ file,
    );
  } catch {
    // Disco no escribible: el mock sigue funcionando en memoria/redis.
  }
}

/** Lee el JSON compartido desde Upstash/Vercel KV (async, solo servidor). */
export async function loadFromRedis(): Promise<FakeDbShape | null> {
  const config = resolveRedisConfig();
  if (!config || isBuildPhase()) return null;
  if (typeof window !== "undefined") return null;
  try {
    const { Redis } = await import("@upstash/redis");
    const redis = new Redis({ url: config.url, token: config.token });
    const raw = await redis.get<unknown>(MOCK_DB_REDIS_KEY);
    if (raw === null || raw === undefined) return null;
    if (typeof raw === "string") return parseDb(raw);
    return isValidDb(raw) ? (raw as FakeDbShape) : null;
  } catch {
    // KV caído o sin credenciales: fallback a seed/memoria sin tumbar la app.
    return null;
  }
}

/** Guarda el JSON compartido en Upstash/Vercel KV. Best-effort. */
export async function saveToRedis(db: FakeDbShape): Promise<void> {
  const config = resolveRedisConfig();
  if (!config || isBuildPhase()) return;
  if (typeof window !== "undefined") return;
  try {
    const { Redis } = await import("@upstash/redis");
    const redis = new Redis({ url: config.url, token: config.token });
    await redis.set(MOCK_DB_REDIS_KEY, JSON.stringify(db));
  } catch {
    // Sin persistencia remota este ciclo: el mock sigue en memoria.
  }
}
