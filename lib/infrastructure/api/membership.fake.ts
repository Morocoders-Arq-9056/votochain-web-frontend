import { getFakeDb, newMockId, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { ManagedUserList, MembershipAction } from "@/lib/domain/membership/managed-user.vo";
import type {
  MembershipPort,
  ManagedUsersPort,
  MembershipOutcome,
} from "@/lib/domain/membership/ports";
import type {
  EligibilityAnswer,
  MembershipRecord,
  RegisterMembership,
  TransitionReason,
} from "@/lib/domain/membership/membership.vo";

/**
 * IAM-admin projection backed by the shared mock DB (`managed-users.json`).
 * Filtra por query/role/standing y permite cambiar rol/standing en memoria.
 */
export class FakeManagedUsersAdapter implements ManagedUsersPort {
  async list(query: string, role: string, standing: string): Promise<ManagedUserList> {
    const db = await getFakeDb();
    const q = query.trim().toLowerCase();
    const items = db.managedUsers.filter(
      (u) =>
        (!q ||
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)) &&
        (!role || u.role === role) &&
        (!standing || u.standing === standing),
    );
    return { total: items.length, items };
  }

  async applyAction(userId: string, action: MembershipAction): Promise<{ ok: boolean }> {
    const db = await getFakeDb();
    const user = db.managedUsers.find((u) => u.id === userId);
    if (!user) return { ok: false };
    if (action === "GRANT_ADMIN") user.role = "ADMIN";
    if (action === "REVOKE_ADMIN") user.role = "VOTER";
    if (action === "SUSPEND") user.standing = "SUSPENDED";
    if (action === "REINSTATE") user.standing = "ACTIVE";
    await saveFakeDb();
    return { ok: true };
  }
}

/**
 * Membership BC backed by the shared mock DB (`memberships.json`).
 * `register` persiste y `judgeEligibility` lee el estado real.
 */
export class FakeMembershipAdapter implements MembershipPort {
  constructor(private readonly _caso?: string) {}

  /**
   * Espejo del backend (`GET /memberships?communityId=`): devuelve TODAS
   * las de la comunidad, sin filtrar por estado. La UI separa activas
   * (quórum) de pendientes; el agregado juzga cada transición.
   */
  async roster(communityId: string): Promise<MembershipRecord[]> {
    return (await getFakeDb()).memberships.filter(
      (r) => r.communityId === communityId,
    );
  }

  async membershipsByPerson(personId: string): Promise<MembershipRecord[]> {
    return (await getFakeDb()).memberships.filter((r) => r.personId === personId);
  }

  async getById(membershipId: string): Promise<MembershipRecord | null> {
    return (await getFakeDb()).memberships.find((r) => r.membershipId === membershipId) ?? null;
  }

  async register(
    command: RegisterMembership,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    const db = await getFakeDb();
    const dupe = db.memberships.find(
      (r) => r.personId === command.personId && r.communityId === command.communityId,
    );
    if (dupe) return { ok: false, code: "ALREADY_MEMBER" };
    const record: MembershipRecord = {
      membershipId: newMockId("mem"),
      personId: command.personId,
      communityId: command.communityId,
      status: "REQUESTED",
      role: "OWNER",
      unitCode: command.unitCode ?? null,
      lastVerdict: null,
    };
    db.memberships.push(record);
    await saveFakeDb();
    return { ok: true, value: record };
  }

  async judgeEligibility(input: {
    personId: string;
    communityId: string;
  }): Promise<EligibilityAnswer> {
    const found = (await getFakeDb()).memberships.find(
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
      snapshotRef: `snap-${found.membershipId}`,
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
    void unit.communityName;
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
    _reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    void _reason;
    return this.rewrite(membershipId, "DELINQUENT", ["ACTIVE"]);
  }

  async clearDelinquency(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "ACTIVE", ["DELINQUENT"]);
  }

  async suspend(
    membershipId: string,
    _reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    void _reason;
    return this.rewrite(membershipId, "SUSPENDED", ["ACTIVE", "DELINQUENT"]);
  }

  async reinstate(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.rewrite(membershipId, "ACTIVE", ["SUSPENDED"]);
  }

  async terminate(
    membershipId: string,
    _reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    void _reason;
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
    const db = await getFakeDb();
    const index = db.memberships.findIndex(
      (r) => r.membershipId === record.membershipId,
    );
    db.memberships[index] = record;
    await saveFakeDb();
    return { ok: true, value: record };
  }
}
