import type {
  ManagedUserList,
  MembershipAction,
} from "./managed-user.vo";
import type {
  EligibilityAnswer,
  MembershipErrorCode,
  MembershipRecord,
  RegisterMembership,
  TransitionReason,
} from "./membership.vo";

export type MembershipOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; code: MembershipErrorCode };

/**
 * Membership BC port (padrón lifecycle + UC10 eligibility anchor).
 * Reads answer membership state; commands return the re-read record,
 * mirroring the backend's requery-after-write.
 */
export interface MembershipPort {
  roster(communityId: string): Promise<MembershipRecord[]>;
  membershipsByPerson(personId: string): Promise<MembershipRecord[]>;
  getById(membershipId: string): Promise<MembershipRecord | null>;
  register(
    command: RegisterMembership,
  ): Promise<MembershipOutcome<MembershipRecord>>;
  judgeEligibility(input: {
    personId: string;
    communityId: string;
  }): Promise<EligibilityAnswer>;
  activate(membershipId: string): Promise<MembershipOutcome<MembershipRecord>>;
  assignUnit(
    membershipId: string,
    unit: { unitCode: string; communityName?: string },
  ): Promise<MembershipOutcome<MembershipRecord>>;
  assignRole(
    membershipId: string,
    role: "PRESIDENT" | "BOARD_MEMBER" | "OWNER",
  ): Promise<MembershipOutcome<MembershipRecord>>;
  markDelinquent(
    membershipId: string,
    reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>>;
  clearDelinquency(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>>;
  suspend(
    membershipId: string,
    reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>>;
  reinstate(membershipId: string): Promise<MembershipOutcome<MembershipRecord>>;
  terminate(
    membershipId: string,
    reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>>;
}

/**
 * IAM-admin projection (P5 user table). The backend exposes no user-listing
 * endpoint, so this port is permanently Fake-backed: it projects IAM users
 * (names, emails, system roles), never Membership records (User ≠ Member).
 */
export interface ManagedUsersPort {
  list(query: string, role: string, standing: string): Promise<ManagedUserList>;
  applyAction(userId: string, action: MembershipAction): Promise<{ ok: boolean }>;
}
