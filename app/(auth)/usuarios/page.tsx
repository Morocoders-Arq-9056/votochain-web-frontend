import { Suspense } from "react";
import { cookies } from "next/headers";
import { UsersFlow } from "./UsersFlow";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { USERS_LOADING } from "@/lib/ui/copy";

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{USERS_LOADING}</p>
      }
    >
      <UsersFlowLoader />
    </Suspense>
  );
}

async function UsersFlowLoader() {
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
  return <UsersFlow nav={roleAwareNav(roles, "dashboard")} />;
}
