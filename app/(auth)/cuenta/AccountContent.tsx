import { cookies } from "next/headers";
import { AccountFlow } from "./AccountFlow";
import { getOutsideIdentities } from "./actions";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { ACCOUNT_ACCESS_TITLE } from "@/lib/ui/copy";
import { buildAccessItems } from "@/lib/ui/account-access";
import { describeViewerRoles } from "@/lib/ui/viewer-roles-label";

/**
 * Cuenta propia del visitante. Las fichas de terceros viven en
 * `/usuarios/[id]` (solo admin): esta ruta nunca muestra datos ajenos.
 */
export async function AccountContent() {
  const jar = await cookies();
  const email = jar.get("email")?.value ?? "";
  const personId = jar.get("personId")?.value ?? "";
  const outsideProviders = await getOutsideIdentities();

  const roles = await createViewerRolesService({
    membership: membershipPort(),
    managedUsers: managedUsersPort(),
  })
    .resolve({ personId, email })
    .catch(() => ({
      isSystemAdmin: false,
      memberships: [],
      isCommunityLead: false,
      canVote: false,
      primaryCommunityId: null,
    }));

  return (
    <AccountFlow
      email={email}
      personCode={personId || undefined}
      initialOutsideProviders={outsideProviders}
      nav={roleAwareNav(roles, "account")}
      accessTitle={ACCOUNT_ACCESS_TITLE}
      accessItems={buildAccessItems(roles)}
      rolesLabel={describeViewerRoles(roles)}
    />
  );
}
