import { z } from "zod";

export const MembershipSchema = z.object({
  standing: z.enum(["REQUESTED", "ACTIVE", "DELINQUENT", "SUSPENDED", "TERMINATED"]),
});

export type Membership = z.infer<typeof MembershipSchema>;

export function canMembershipVote(m: Membership): boolean {
  return MembershipSchema.parse(m).standing === "ACTIVE";
}

/**
 * Membership BC record (MembershipResource). Statuses and roles use the
 * backend's ubiquitous language verbatim: MembershipStatus
 * (REQUESTED|ACTIVE|DELINQUENT|SUSPENDED|TERMINATED) and CommunityRoleKind
 * (PRESIDENT|BOARD_MEMBER|OWNER).
 */
export const MembershipRecordSchema = z.object({
  membershipId: z.string().min(1),
  personId: z.string().min(1),
  communityId: z.string().min(1),
  status: z.enum([
    "REQUESTED",
    "ACTIVE",
    "DELINQUENT",
    "SUSPENDED",
    "TERMINATED",
  ]),
  role: z.enum(["PRESIDENT", "BOARD_MEMBER", "OWNER"]),
  unitCode: z.string().nullable(),
  lastVerdict: z.string().nullable(),
});

export type MembershipRecord = z.infer<typeof MembershipRecordSchema>;

/**
 * Frozen eligibility judgment (EligibilityAnswerResource, UC10 anchor).
 * Absence answers eligible:false — never 404.
 */
export const EligibilityAnswerSchema = z.object({
  eligible: z.boolean(),
  snapshotRef: z.string().min(1),
  standingObserved: z.string().min(1),
});

export type EligibilityAnswer = z.infer<typeof EligibilityAnswerSchema>;

export const RegisterMembershipSchema = z.object({
  personId: z.string().min(1),
  communityId: z.string().min(1),
  unitCode: z.string().min(1).optional(),
});

export type RegisterMembership = z.infer<typeof RegisterMembershipSchema>;

export const TransitionReasonSchema = z.object({
  reason: z.string().min(1),
});

export type TransitionReason = z.infer<typeof TransitionReasonSchema>;

export type MembershipErrorCode =
  | "NOT_FOUND"
  | "ALREADY_MEMBER"
  | "NOT_ALLOWED"
  | "ILLEGAL_TRANSITION"
  | "ROLE_REQUIRES_ACTIVE"
  | "COMMUNITY_CLOSED"
  | "TERMINAL"
  | "UNAVAILABLE"
  | "UNEXPECTED";
