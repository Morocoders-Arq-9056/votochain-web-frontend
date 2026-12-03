import type { ManagedUserList } from "@/lib/domain/membership/managed-user.vo";
import type {
  MembershipPort,
  ManagedUsersPort,
  MembershipOutcome,
} from "@/lib/domain/membership/ports";
import type {
  EligibilityAnswer,
  MembershipRecord,
  RegisterMembership,
} from "@/lib/domain/membership/membership.vo";

const SEED: ManagedUserList = {
  total: 4,
  items: [
    {
      id: "u-01",
      name: "María Quispe",
      email: "maria@example.pe",
      role: "VOTER",
      standing: "ACTIVE",
    },
    {
      id: "u-02",
      name: "José Huamán",
      email: "jose@example.pe",
      role: "ADMIN",
      standing: "ACTIVE",
    },
    {
      id: "u-03",
      name: "Ana Torres",
      email: "ana@example.pe",
      role: "VOTER",
      standing: "SUSPENDED",
    },
    {
      id: "u-04",
      name: "Luis Paredes",
      email: "luis@example.pe",
      role: "VOTER",
      standing: "ACTIVE",
    },
  ],
};

/**
 * IAM-admin projection (P5). No backend listing endpoint exists, so this
 * adapter is permanently in-memory by design — it is not a stand-in for
 * an HTTP adapter.
 */
export class FakeManagedUsersAdapter implements ManagedUsersPort {
  async list(query: string): Promise<ManagedUserList> {
    const q = query.trim().toLowerCase();
    if (!q) return SEED;
    return {
      total: SEED.items.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q),
      ).length,
      items: SEED.items.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q),
      ),
    };
  }

  async applyAction(): Promise<{ ok: boolean }> {
    return { ok: true };
  }
}

function seedRecord(overrides: Partial<MembershipRecord>): MembershipRecord {
  return {
    membershipId: "mem-01",
    personId: "persona-demo",
    communityId: "com-01",
    status: "ACTIVE",
    role: "OWNER",
    unitCode: "A-101",
    lastVerdict: "MATCH",
    ...overrides,
  };
}

/**
 * In-memory Membership BC. Mirrors HTTP semantics: unknown ids answer
 * NOT_FOUND, illegal transitions answer ILLEGAL_TRANSITION, absence
 * answers eligible:false (never throws).
 */
export class FakeMembershipAdapter implements MembershipPort {
  constructor(private readonly _caso?: string) {}
  private readonly records: MembershipRecord[] = [
    seedRecord({}),
    seedRecord({
      membershipId: "mem-02",
      personId: "persona-observadora",
      status: "REQUESTED",
      role: "PRESIDENT",
      unitCode: null,
      lastVerdict: null,
    }),
  ];

  async roster(communityId: string): Promise<MembershipRecord[]> {
    return this.records.filter(
      (r) => r.communityId === communityId && r.status === "ACTIVE",
    );
  }

  async membershipsByPerson(personId: string): Promise<MembershipRecord[]> {
    return this.records.filter((r) => r.personId === personId);
  }

  async getById(membershipId: string): Promise<MembershipRecord | null> {
    return this.records.find((r) => r.membershipId === membershipId) ?? null;
  }

  async register(
    command: RegisterMembership,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const record = seedRecord({
      membershipId: `mem-${this.records.length + 1}`,
      personId: command.personId,
      communityId: command.communityId,
      status: "REQUESTED",
      unitCode: command.unitCode ?? null,
      lastVerdict: null,
    });
    this.records.push(record);
    return { ok: true, value: record };
  }

  async judgeEligibility(input: {
    personId: string;
    communityId: string;
  }): Promise<EligibilityAnswer> {
    const found = this.records.find(
      (r) => r.personId === input.personId && r.communityId === input.communityId,
    );
    if (!found || found.status !== "ACTIVE") {
      return {
        eligible: false,
        snapshotRef: "snap-absent",
        standingObserved: found?.status ?? "NOT_A_MEMBER",
      };
    }
    return {
      eligible: true,
      snapshotRef: "snap-demo",
      standingObserved: found.status,
    };
  }

  async activate(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "ACTIVE", ["REQUESTED"]);
  }

  async assignUnit(
    membershipId: string,
    unit: { unitCode: string; communityName?: string },
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const found = await this.getById(membershipId);
    if (!found) return { ok: false, code: "NOT_FOUND" };
    return this.replace({ ...found, unitCode: unit.unitCode });
  }

  async assignRole(
    membershipId: string,
    role: "PRESIDENT" | "BOARD_MEMBER" | "OWNER",
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const found = await this.getById(membershipId);
    if (!found) return { ok: false, code: "NOT_FOUND" };
    if (found.status !== "ACTIVE") return { ok: false, code: "ROLE_REQUIRES_ACTIVE" };
    return this.replace({ ...found, role });
  }

  async markDelinquent(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "DELINQUENT", ["ACTIVE"]);
  }

  async clearDelinquency(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "ACTIVE", ["DELINQUENT"]);
  }

  async suspend(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "SUSPENDED", ["ACTIVE", "DELINQUENT"]);
  }

  async reinstate(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "ACTIVE", ["SUSPENDED"]);
  }

  async terminate(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const found = await this.getById(membershipId);
    if (!found) return { ok: false, code: "NOT_FOUND" };
    if (found.status === "TERMINATED") return { ok: false, code: "TERMINAL" };
    return this.rewrite(membershipId, "TERMINATED", [
      "REQUESTED",
      "ACTIVE",
      "DELINQUENT",
      "SUSPENDED",
    ]);
  }

  private async rewrite(
    membershipId: string,
    status: MembershipRecord["status"],
    allowedFrom: MembershipRecord["status"][],
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const found = await this.getById(membershipId);
    if (!found) return { ok: false, code: "NOT_FOUND" };
    if (!allowedFrom.includes(found.status)) {
      return { ok: false, code: "ILLEGAL_TRANSITION" };
    }
    return this.replace({ ...found, status });
  }

  private async replace(
    record: MembershipRecord,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const index = this.records.findIndex(
      (r) => r.membershipId === record.membershipId,
    );
    this.records[index] = record;
    return { ok: true, value: record };
  }
}
