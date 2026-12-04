/**
 * MOCK-ONLY: sube `.mock-db.json` (o el seed de `fixtures/` si no existe)
 * a Upstash/Vercel KV bajo la key `votochain:mock-db:v3`.
 *
 * Uso (PowerShell, con tus vars nuevas ya rotadas):
 *   $env:KV_REST_API_URL="https://..."
 *   $env:KV_REST_API_TOKEN="..."
 *   pnpm exec node scripts/seed-mock-db.mjs
 *   # o con archivo concreto:
 *   pnpm exec node scripts/seed-mock-db.mjs .mock-db.json
 *
 * Tambien acepta UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN.
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const KEY = "votochain:mock-db:v3";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function buildSeed() {
  const f = (n) => readJson(join(root, "lib", "infrastructure", "api", "fixtures", n));
  const communities = f("communities.json").map((c) => ({
    communityId: c.communityId,
    standing: {
      standing: c.standing,
      acceptsMembers: c.acceptsMembers,
      acceptsProposals: c.acceptsProposals,
    },
  }));
  return {
    version: 3,
    users: f("users.json"),
    memberships: f("memberships.json"),
    proposals: f("proposals.json"),
    receipts: f("receipts.json"),
    otpChallenges: f("otp-challenges.json"),
    consents: f("consents.json"),
    communities,
    erasures: f("erasures.json"),
    identities: f("identities.json"),
    managedUsers: f("managed-users.json"),
    tallyBases: f("tally-bases.json"),
  };
}

function isValidDb(db) {
  const v = db?.version;
  return !!db && (v === 1 || v === 2 || v === 3) && Array.isArray(db?.users) && Array.isArray(db?.memberships);
}

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
if (!url || !token) {
  console.error("Falta KV_REST_API_URL y KV_REST_API_TOKEN (o alias UPSTASH_*).");
  process.exit(1);
}

const arg = process.argv[2];
let db;
if (arg && existsSync(arg)) {
  db = readJson(arg);
} else if (existsSync(join(root, ".mock-db.json"))) {
  db = readJson(join(root, ".mock-db.json"));
  console.log("Origen: .mock-db.json local");
} else {
  db = buildSeed();
  console.log("Origen: fixtures/ (no hay .mock-db.json)");
}
if (!isValidDb(db)) {
  console.error("El JSON no parece un FakeDbShape valido (users + memberships).");
  process.exit(1);
}
db.version = 3;

const { Redis } = await import("@upstash/redis");
const redis = new Redis({ url, token });
await redis.set(KEY, JSON.stringify(db));
console.log(`OK: ${KEY} subido (${db.users.length} users, ${db.proposals.length} proposals, ${db.receipts.length} receipts).`);
