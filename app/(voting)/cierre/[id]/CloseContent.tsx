import { cookies } from "next/headers";
import { CloseFlow } from "./CloseFlow";
import { getTally } from "./actions";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { roleAwareNav, toSidebarItems } from "@/components/organisms/identityNav";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

export async function CloseContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const jar = await cookies();
  const [tally, roles] = await Promise.all([
    getTally(id),
    createViewerRolesService({
      membership: membershipPort(),
      managedUsers: managedUsersPort(),
    })
      .resolve({
        personId: jar.get("personId")?.value ?? "",
        email: jar.get("email")?.value ?? "",
      })
      .catch(() => ANONYMOUS_ROLES),
  ]);
  return (
    <CloseFlow
      proposalId={id}
      initialTally={tally}
      sidebarItems={toSidebarItems(roleAwareNav(roles, "vote")).map(
        (item) => ({ ...item, active: false }),
      )}
    />
  );
}
