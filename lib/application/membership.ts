import type {
  MembershipOutcome,
  MembershipPort,
} from "@/lib/domain/membership/ports";
import { RegisterMembershipSchema } from "@/lib/domain/membership/membership.vo";
import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";

/**
 * Application service (Membership BC). It orchestrates: loads membership
 * state through the port and returns domain outcomes. It holds no business
 * rules of its own — standing transitions are judged by the backend
 * aggregate, eligibility by UC10's frozen snapshot.
 */
export function createMembershipService(port: MembershipPort) {
  return {
    roster(communityId: string): Promise<MembershipRecord[]> {
      return port.roster(communityId);
    },
    membershipsByPerson(personId: string): Promise<MembershipRecord[]> {
      return port.membershipsByPerson(personId);
    },
    judgeEligibility(input: { personId: string; communityId: string }) {
      return port.judgeEligibility(input);
    },
    register(input: { personId: string; communityId: string; unitCode?: string }) {
      return port.register(RegisterMembershipSchema.parse(input));
    },
    transition(
      membershipId: string,
      action:
        | { kind: "activate" }
        | { kind: "clearDelinquency" }
        | { kind: "reinstate" }
        | { kind: "assignUnit"; unitCode: string; communityName?: string }
        | { kind: "assignRole"; role: "PRESIDENT" | "BOARD_MEMBER" | "OWNER" }
        | { kind: "markDelinquent"; reason: string }
        | { kind: "suspend"; reason: string }
        | { kind: "terminate"; reason: string },
    ): Promise<MembershipOutcome<MembershipRecord>> {
      switch (action.kind) {
        case "activate":
          return port.activate(membershipId);
        case "clearDelinquency":
          return port.clearDelinquency(membershipId);
        case "reinstate":
          return port.reinstate(membershipId);
        case "assignUnit":
          return port.assignUnit(membershipId, {
            unitCode: action.unitCode,
            communityName: action.communityName,
          });
        case "assignRole":
          return port.assignRole(membershipId, action.role);
        case "markDelinquent":
          return port.markDelinquent(membershipId, { reason: action.reason });
        case "suspend":
          return port.suspend(membershipId, { reason: action.reason });
        case "terminate":
          return port.terminate(membershipId, { reason: action.reason });
      }
    },
  };
}

export type MembershipService = ReturnType<typeof createMembershipService>;
