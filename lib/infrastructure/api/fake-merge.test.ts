// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readFileSync } from "node:fs";

let dir: string;
let file: string;

const OLD_DB = {
  version: 2,
  users: [
    {
      userId: "usr-mi",
      personId: "per-mi",
      email: "mio@example.pe",
      standing: "ACTIVE",
      outsideLinked: [],
    },
  ],
  memberships: [],
  proposals: [
    {
      proposalId: "prop-001",
      communityId: "com-01",
      status: "OPEN",
      options: ["SI", "NO", "ABSTENCION"],
      quorum: { threshold: 0.5, basis: "activos" },
    },
  ],
  receipts: [
    {
      voteId: "AUT-mio",
      proposalId: "prop-001",
      voterAddress: "0x0",
      choice: "SI",
      status: "CONFIRMED",
      txHash: "0xabc",
    },
  ],
  otpChallenges: [],
  consents: [],
  communities: [],
  erasures: [],
  identities: [],
  managedUsers: [],
  tallyBases: [],
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "votochain-merge-"));
  file = join(dir, ".mock-db.json");
  writeFileSync(file, JSON.stringify(OLD_DB));
  process.env.MOCK_DB_DIR = dir;
  delete process.env.VITEST;
  vi.resetModules();
});

afterEach(() => {
  process.env.VITEST = "true";
  delete process.env.MOCK_DB_DIR;
  vi.resetModules();
  rmSync(dir, { recursive: true, force: true });
});

describe("fake seed merge", () => {
  it("añade prop-003 sin tocar los datos del usuario", async () => {
    const { getFakeDb } = await import("./fake-db");
    const db = await getFakeDb();
    expect(db.proposals.map((p) => p.proposalId)).toContain("prop-003");
    // Lo del usuario intacto: su cuenta y su voto siguen ahí.
    expect(db.users.map((u) => u.email)).toContain("mio@example.pe");
    expect(db.receipts.map((r) => r.voteId)).toContain("AUT-mio");
    expect(db.version).toBe(3);
    // Y quedó persistido en disco.
    const onDisk = JSON.parse(readFileSync(file, "utf8")) as {
      proposals: { proposalId: string }[];
    };
    expect(onDisk.proposals.map((p) => p.proposalId)).toContain("prop-003");
  });
});
