import type {
  ManagedUsersPort,
  MembershipPort,
} from "@/lib/domain/membership/ports";
import {
  ANONYMOUS_ROLES,
  type ViewerRoles,
} from "@/lib/domain/membership/viewer-roles.vo";

/**
 * Resuelve los roles del visitante para navegación y hub mixto. Orquesta dos
 * puertos (padrón por `personId`, usuarios gestionados por `email`) y nunca
 * falla: cada puerto se lee por separado y el error cae a rol mínimo.
 */
export function createViewerRolesService(deps: {
  membership: MembershipPort;
  managedUsers: ManagedUsersPort;
}) {
  return {
    async resolve(input: {
      personId: string;
      email: string;
    }): Promise<ViewerRoles> {
      const [memberships, admins] = await Promise.all([
        input.personId
          ? deps.membership
              .membershipsByPerson(input.personId)
              .catch(() => [])
          : Promise.resolve([]),
        input.email
          ? deps.managedUsers
              .list("", "ADMIN", "")
              .then((page) =>
                page.items.filter(
                  (u) => u.email.toLowerCase() === input.email.toLowerCase(),
                ),
              )
              .catch(() => [])
          : Promise.resolve([]),
      ]);

      const actives = memberships.filter((m) => m.status === "ACTIVE");
      return {
        isSystemAdmin: admins.length > 0,
        memberships: memberships.map((m) => ({
          communityId: m.communityId,
          role: m.role,
          status: m.status,
        })),
        isCommunityLead: actives.length > 0,
        canVote: actives.length > 0,
        primaryCommunityId: actives[0]?.communityId ?? null,
      } satisfies ViewerRoles;
    },
  };
}

export type ViewerRolesService = ReturnType<typeof createViewerRolesService>;
export { ANONYMOUS_ROLES };
