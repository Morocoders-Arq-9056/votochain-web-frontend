import type { ViewerRoles } from "@/lib/domain/membership/viewer-roles.vo";
import {
  ACCOUNT_ACCESS_JOIN,
  ACCOUNT_ACCESS_JOIN_DETAIL,
  ACCOUNT_ACCESS_PADRON,
  ACCOUNT_ACCESS_PADRON_DETAIL,
  ACCOUNT_ACCESS_PENDING,
  ACCOUNT_ACCESS_PENDING_DETAIL,
  ACCOUNT_ACCESS_PROPOSALS,
  ACCOUNT_ACCESS_PROPOSALS_DETAIL,
  ACCOUNT_ACCESS_USERS,
  ACCOUNT_ACCESS_USERS_DETAIL,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

export interface AccountAccessItem {
  href: string;
  label: string;
  detail: string;
}

/**
 * Tarjetas del hub mixto según el estado de ingreso. Sin membresías →
 * invitación a unirse; con solicitud pendiente → estado; con ACTIVE →
 * accesos plenos; admin IAM → gestión. Puro y testeable.
 */
export function buildAccessItems(roles: ViewerRoles): AccountAccessItem[] {
  const community = roles.primaryCommunityId ?? undefined;
  const items: AccountAccessItem[] = [];
  const actives = roles.memberships.filter((m) => m.status === "ACTIVE");
  const pending = roles.memberships.filter((m) => m.status !== "ACTIVE");

  if (roles.memberships.length === 0 && !roles.isSystemAdmin) {
    items.push({
      href: routes.padron(),
      label: ACCOUNT_ACCESS_JOIN,
      detail: ACCOUNT_ACCESS_JOIN_DETAIL,
    });
  }
  for (const m of pending) {
    items.push({
      href: routes.padron({ community: m.communityId }),
      label: `${ACCOUNT_ACCESS_PENDING} · ${m.communityId}`,
      detail: ACCOUNT_ACCESS_PENDING_DETAIL,
    });
  }
  if (actives.length > 0) {
    items.push({
      href: routes.padron(community ? { community } : undefined),
      label: ACCOUNT_ACCESS_PADRON,
      detail: ACCOUNT_ACCESS_PADRON_DETAIL,
    });
    items.push({
      href: routes.propuestas(community ? { community } : undefined),
      label: ACCOUNT_ACCESS_PROPOSALS,
      detail: ACCOUNT_ACCESS_PROPOSALS_DETAIL,
    });
  }
  if (roles.isSystemAdmin) {
    if (actives.length === 0) {
      items.push({
        href: routes.padron(community ? { community } : undefined),
        label: ACCOUNT_ACCESS_PADRON,
        detail: ACCOUNT_ACCESS_PADRON_DETAIL,
      });
      items.push({
        href: routes.propuestas(community ? { community } : undefined),
        label: ACCOUNT_ACCESS_PROPOSALS,
        detail: ACCOUNT_ACCESS_PROPOSALS_DETAIL,
      });
    }
    items.push({
      href: routes.usuarios(),
      label: ACCOUNT_ACCESS_USERS,
      detail: ACCOUNT_ACCESS_USERS_DETAIL,
    });
  }
  return items;
}
