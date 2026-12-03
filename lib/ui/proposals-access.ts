import type { ViewerRoles } from "@/lib/domain/membership/viewer-roles.vo";
import { isCommunityLeadOf } from "@/lib/ui/member-actions";

/**
 * ¿Puede esta persona crear/abrir votaciones en la comunidad? Solo la
 * directiva con membresía ACTIVE. El admin IAM sin membresía no puede:
 * administra usuarios, no votaciones. Puro y testeable; el backend juzga
 * de verdad con 403 (mapeado a NOT_ALLOWED).
 */
export function canManageProposals(
  roles: ViewerRoles,
  communityId: string,
): boolean {
  return isCommunityLeadOf(roles, communityId);
}
