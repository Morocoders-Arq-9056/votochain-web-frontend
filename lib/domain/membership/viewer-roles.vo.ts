import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";

/**
 * Roles del visitante para navegación y hub (pantalla mixta). Se resuelve
 * tras el login leyendo los puertos — nunca viaja en la cookie ni en el
 * outcome de login. Fail-open: sin datos, visitante = votante sin accesos.
 */
export interface ViewerCommunityRole {
  communityId: string;
  role: MembershipRecord["role"];
  status: MembershipRecord["status"];
}

export interface ViewerRoles {
  /** Admin IAM (ManagedUser role ADMIN con ese email). */
  isSystemAdmin: boolean;
  /** Membresías de la persona en todas sus comunidades. */
  memberships: ViewerCommunityRole[];
  /** Directivo con membresía ACTIVE (PRESIDENT | BOARD_MEMBER | OWNER). */
  isCommunityLead: boolean;
  /** Alguna membresía ACTIVE (puede votar si además verifica biometría). */
  canVote: boolean;
  /** Primera comunidad con membresía ACTIVE (atajo de navegación). */
  primaryCommunityId: string | null;
}

export const ANONYMOUS_ROLES: ViewerRoles = {
  isSystemAdmin: false,
  memberships: [],
  isCommunityLead: false,
  canVote: false,
  primaryCommunityId: null,
};
