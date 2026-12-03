import type { ViewerRoles } from "@/lib/domain/membership/viewer-roles.vo";
import {
  ROLE_BOARD_MEMBER_LABEL,
  ROLE_NONE_LABEL,
  ROLE_OWNER_LABEL,
  ROLE_PRESIDENT_LABEL,
  ROLE_SYSTEM_ADMIN_LABEL,
} from "@/lib/ui/copy";

const LEAD_LABEL: Record<ViewerRoles["memberships"][number]["role"], string> = {
  OWNER: ROLE_OWNER_LABEL,
  PRESIDENT: ROLE_PRESIDENT_LABEL,
  BOARD_MEMBER: ROLE_BOARD_MEMBER_LABEL,
};

/**
 * Etiqueta de roles en español (usted, sobrio) para "Roles" en Cuenta.
 * Orden: admin IAM, cargos directivos ACTIVE, votante, sin rol.
 */
export function describeViewerRoles(roles: ViewerRoles): string {
  const parts: string[] = [];
  if (roles.isSystemAdmin) parts.push(ROLE_SYSTEM_ADMIN_LABEL);
  for (const m of roles.memberships.filter((m) => m.status === "ACTIVE")) {
    parts.push(`${LEAD_LABEL[m.role]} · ${m.communityId}`);
  }
  if (parts.length === 0) return ROLE_NONE_LABEL;
  return parts.join(" · ");
}
