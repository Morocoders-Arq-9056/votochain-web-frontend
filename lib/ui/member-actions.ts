import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";

export type MemberTransitionKind =
  | "activate"
  | "markDelinquent"
  | "clearDelinquency"
  | "suspend"
  | "reinstate"
  | "terminate";

export type MemberAssignKind = "assignUnit" | "assignRole";

/**
 * Transiciones ofrecidas por estado en la UI. Guía visual únicamente: el
 * agregado del backend juzga cada transición (UC1–UC9) y el error se mapea
 * con `toMembershipErrorCode`.
 */
export function availableTransitions(
  status: MembershipRecord["status"],
): MemberTransitionKind[] {
  switch (status) {
    case "REQUESTED":
      return ["activate", "terminate"];
    case "ACTIVE":
      return ["markDelinquent", "suspend", "terminate"];
    case "DELINQUENT":
      return ["clearDelinquency", "suspend", "terminate"];
    case "SUSPENDED":
      return ["reinstate", "terminate"];
    case "TERMINATED":
      return [];
  }
}

export function transitionNeedsReason(kind: MemberTransitionKind): boolean {
  return kind === "markDelinquent" || kind === "suspend" || kind === "terminate";
}
