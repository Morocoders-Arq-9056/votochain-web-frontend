"use server";

import { cookies } from "next/headers";
import { createMembershipService } from "@/lib/application/membership";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { canManageProposals } from "@/lib/ui/proposals-access";
import { RegisterMembershipSchema } from "@/lib/domain/membership/membership.vo";

/**
 * Registra el par (persona, comunidad) (UC1). Herramienta de la directiva:
 * inscribir a otra persona exige membresía ACTIVE en la comunidad. El
 * auto-registro va por `requestOwnMembership`.
 */
export async function registerMembership(input: unknown) {
  const parsed = RegisterMembershipSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  const jar = await cookies();
  const roles = await createViewerRolesService({
    membership: membershipPort(),
    managedUsers: managedUsersPort(),
  })
    .resolve({
      personId: jar.get("personId")?.value ?? "",
      email: jar.get("email")?.value ?? "",
    })
    .catch(() => ANONYMOUS_ROLES);
  if (!canManageProposals(roles, parsed.data.communityId)) {
    return { ok: false as const, code: "NOT_ALLOWED" as const };
  }
  return createMembershipService(membershipPort()).register(parsed.data);
}

/**
 * Auto-solicitud (P17): la persona visitante pide unirse ella misma.
 * No exige directiva; el agregado valida duplicados y la deja REQUESTED.
 */
export async function requestOwnMembership(communityId: string) {
  const jar = await cookies();
  const personId = jar.get("personId")?.value ?? "";
  if (!personId) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  return createMembershipService(membershipPort()).register({
    personId,
    communityId,
  });
}
