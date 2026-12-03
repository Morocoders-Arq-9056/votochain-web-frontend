import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";
import type { ViewerRoles } from "@/lib/domain/membership/viewer-roles.vo";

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

/**
 * ¿Administra el visitante esta comunidad? Directiva con membresía ACTIVE
 * en ella. El admin IAM sin membresía no administra el padrón.
 */
export function isCommunityLeadOf(
  roles: ViewerRoles,
  communityId: string,
): boolean {
  return roles.memberships.some(
    (m) => m.communityId === communityId && m.status === "ACTIVE",
  );
}

/**
 * Parte el padrón para la vista P18: activas (cuentan para quórum) y
 * pendientes de gestión (REQUESTED el resto de estados). Orden estable:
 * conserva el orden de entrada.
 */
export function partitionRoster(records: MembershipRecord[]): {
  active: MembershipRecord[];
  pending: MembershipRecord[];
} {
  const active: MembershipRecord[] = [];
  const pending: MembershipRecord[] = [];
  for (const record of records) {
    if (record.status === "ACTIVE") active.push(record);
    else pending.push(record);
  }
  return { active, pending };
}
