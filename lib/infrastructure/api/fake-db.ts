// MOCK-ONLY: único archivo del repo con permiso para usar `localStorage` y
// el disco local. Solo se usa cuando `USE_MOCK_API=true` (prototipo sin
// backend). Nunca guarda sesión ni secretos: la sesión real vive en cookie
// `httpOnly`.
// Persistencia por capas: memoria del proceso (rápido) + archivo
// `.mock-db.json` en la raíz (sobrevive a rebuilds y reinicios de `pnpm dev`)
// + `localStorage` en navegador (respaldo de tests/jsdom). Ningún cliente
// del frontend lee fakes directo: todo pasa por server actions.
import type { CommunityStandingAnswer } from "@/lib/domain/community/community.vo";
import type { ConsentScope, ConsentState } from "@/lib/domain/consent/consent.vo";
import type { ErasureStandingAnswer } from "@/lib/domain/consent/erasure.vo";
import type { DocumentVerdict } from "@/lib/domain/identity/document.vo";
import type { ManagedUser } from "@/lib/domain/membership/managed-user.vo";
import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";
import type { OtpPurpose } from "@/lib/domain/otp/otp.vo";
import type { Proposal } from "@/lib/domain/voting/proposal.vo";
import type { VoterReceipt } from "@/lib/domain/voting/voter-receipt.vo";
import communitiesSeed from "@/lib/infrastructure/api/fixtures/communities.json";
import consentsSeed from "@/lib/infrastructure/api/fixtures/consents.json";
import erasuresSeed from "@/lib/infrastructure/api/fixtures/erasures.json";
import identitiesSeed from "@/lib/infrastructure/api/fixtures/identities.json";
import managedUsersSeed from "@/lib/infrastructure/api/fixtures/managed-users.json";
import membershipsSeed from "@/lib/infrastructure/api/fixtures/memberships.json";
import otpSeed from "@/lib/infrastructure/api/fixtures/otp-challenges.json";
import proposalsSeed from "@/lib/infrastructure/api/fixtures/proposals.json";
import receiptsSeed from "@/lib/infrastructure/api/fixtures/receipts.json";
import tallyBasesSeed from "@/lib/infrastructure/api/fixtures/tally-bases.json";
import usersSeed from "@/lib/infrastructure/api/fixtures/users.json";

export interface FakeUser {
  userId: string;
  personId: string;
  email: string;
  standing: "ACTIVE" | "SUSPENDED" | "LOCKED";
  outsideLinked: string[];
}

export interface FakeCommunity {
  communityId: string;
  standing: CommunityStandingAnswer;
}

export interface FakeConsentRecord {
  personId: string;
  scope: ConsentScope;
  state: ConsentState;
}

export interface FakeErasureRecord {
  personId: string;
  requestId: string;
  answer: ErasureStandingAnswer;
}

export interface FakeIdentityRecord {
  personId: string;
  documentRef: string;
  verdict: DocumentVerdict;
  examinationId: string;
  examinationStanding: string;
}

export interface FakeOtpChallenge {
  key: string;
  code: string;
  purpose: OtpPurpose;
  expiresAt: number;
  attemptsLeft: number;
  invalidated: boolean;
}

export interface FakeTallyBase {
  proposalId: string;
  si: number;
  no: number;
  abstencion: number;
  eligible: number;
}

export interface FakeDbShape {
  version: 3;
  users: FakeUser[];
  memberships: MembershipRecord[];
  proposals: Proposal[];
  receipts: VoterReceipt[];
  otpChallenges: FakeOtpChallenge[];
  consents: FakeConsentRecord[];
  communities: FakeCommunity[];
  erasures: FakeErasureRecord[];
  identities: FakeIdentityRecord[];
  managedUsers: ManagedUser[];
  tallyBases: FakeTallyBase[];
}

const STORAGE_KEY = "votochain:mock-db:v3";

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

/**
 * Carga perezosa de `node:fs`/`node:path` solo en servidor. Este módulo
 * nunca entra al bundle cliente (ningún componente lo importa directo),
 * así que el `require` jamás se ejecuta en el navegador.
 */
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

/** Ruta del archivo-disco. `null` = no persistir (tests, build, navegador). */
function dbFilePath(): string | null {
  const deps = nodeDeps();
  if (!deps || isBuildPhase()) return null;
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

function migrateDb(db: FakeDbShape): FakeDbShape {
  let out = db;
  if ((out.version as number) < 2) {
    out = {
      ...out,
      version: 2 as never,
      tallyBases: deepClone(tallyBasesSeed) as FakeDbShape["tallyBases"],
    };
  }
  return mergeSeed(out);
}

/**
 * Fusión del seed: añade por id lo que falte (propuestas, bases, cuentas…)
 * sin tocar jamás lo creado o mutado por el usuario (votos, roles,
 * borradores). Así el seed nuevo aparece solo al recargar.
 */
function mergeSeed(db: FakeDbShape): FakeDbShape {
  const seed = seedDb();
  const has = <T>(items: T[], key: (t: T) => string, value: string) =>
    items.some((t) => key(t) === value);
  const proposals = [
    ...db.proposals,
    ...seed.proposals.filter((s) => !has(db.proposals, (p) => p.proposalId, s.proposalId)),
  ];
  const tallyBases = [
    ...(db.tallyBases ?? []),
    ...seed.tallyBases.filter((s) => !has(db.tallyBases ?? [], (b) => b.proposalId, s.proposalId)),
  ];
  const users = [
    ...db.users,
    ...seed.users.filter(
      (s) => !has(db.users, (u) => u.email.toLowerCase(), s.email.toLowerCase()),
    ),
  ];
  const communities = [
    ...db.communities,
    ...seed.communities.filter(
      (s) => !has(db.communities, (c) => c.communityId, s.communityId),
    ),
  ];
  const identities = [
    ...db.identities,
    ...seed.identities.filter((s) => !has(db.identities, (i) => i.personId, s.personId)),
  ];
  const managedUsers = [
    ...db.managedUsers,
    ...seed.managedUsers.filter(
      (s) => !has(db.managedUsers, (u) => u.email.toLowerCase(), s.email.toLowerCase()),
    ),
  ];
  return {
    ...db,
    version: 3,
    proposals,
    tallyBases,
    users,
    communities,
    identities,
    managedUsers,
  };
}

function readFileDb(): FakeDbShape | null {
  const file = dbFilePath();
  if (!file) return null;
  const deps = nodeDeps();
  if (!deps) return null;
  try {
    const raw = deps.fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return isValidDb(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Escritura atómica (tmp + rename) para no corromper si el proceso muere. */
function writeFileDb(db: FakeDbShape): void {
  const file = dbFilePath();
  if (!file) return;
  const deps = nodeDeps();
  if (!deps) return;
  try {
    deps.fs.mkdirSync(/*turbopackIgnore: true*/ deps.path.dirname(file), {
      recursive: true,
    });
    const tmp = `${file}.${process.pid}.tmp`;
    deps.fs.writeFileSync(/*turbopackIgnore: true*/ tmp, JSON.stringify(db, null, 2), "utf8");
    deps.fs.renameSync(/*turbopackIgnore: true*/ tmp, /*turbopackIgnore: true*/ file);
  } catch {
    // Disco no escribible: el mock sigue funcionando en memoria.
  }
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function seedDb(): FakeDbShape {
  return {
    version: 3,
    users: deepClone(usersSeed) as FakeDbShape["users"],
    memberships: deepClone(membershipsSeed) as FakeDbShape["memberships"],
    proposals: deepClone(proposalsSeed) as FakeDbShape["proposals"],
    receipts: deepClone(receiptsSeed) as FakeDbShape["receipts"],
    otpChallenges: deepClone(otpSeed) as FakeDbShape["otpChallenges"],
    consents: deepClone(consentsSeed) as FakeDbShape["consents"],
    communities: (deepClone(communitiesSeed) as Array<{
      communityId: string;
      standing: string;
      acceptsMembers: boolean;
      acceptsProposals: boolean;
    }>).map((c) => ({
      communityId: c.communityId,
      standing: {
        standing: c.standing,
        acceptsMembers: c.acceptsMembers,
        acceptsProposals: c.acceptsProposals,
      } as CommunityStandingAnswer,
    })),
    erasures: deepClone(erasuresSeed) as FakeDbShape["erasures"],
    identities: deepClone(identitiesSeed) as FakeDbShape["identities"],
    managedUsers: deepClone(managedUsersSeed) as FakeDbShape["managedUsers"],
    tallyBases: deepClone(tallyBasesSeed) as FakeDbShape["tallyBases"],
  };
}

let memory: FakeDbShape | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readBrowser(): FakeDbShape | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FakeDbShape;
    const version = parsed?.version as number | undefined;
    if (
      (version === 1 || version === 2 || version === 3) &&
      Array.isArray(parsed.users)
    )
      return parsed;
    return null;
  } catch {
    return null;
  }
}

/** Devuelve el singleton mutable compartido por todos los `*.fake.ts`. */
export function getFakeDb(): FakeDbShape {
  if (memory) return memory;
  const loaded = readFileDb() ?? readBrowser() ?? seedDb();
  memory = migrateDb(loaded);
  // Si el archivo no existía (o migró), el estado queda persistido.
  writeFileDb(memory);
  return memory;
}

/** Persiste en memoria + disco (servidor) o `localStorage` (navegador). */
export function saveFakeDb(): void {
  if (!memory) return;
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
    } catch {
      // Cuota llena o modo privado: el mock sigue funcionando en memoria.
    }
    return;
  }
  writeFileDb(memory);
}

/** Restaura el seed de los fixtures JSON (memoria + disco + navegador). */
export function resetFakeDb(): FakeDbShape {
  memory = seedDb();
  writeFileDb(memory);
  if (isBrowser()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Sin almacenamiento: nada que limpiar.
    }
  }
  return memory;
}

export function newMockId(prefix: string): string {
  const uuid =
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
  return `${prefix}-${uuid.slice(0, 8)}`;
}

export function randomTxHash(): string {
  const bytes = Array.from({ length: 32 }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0"),
  ).join("");
  return `0x${bytes}`;
}
