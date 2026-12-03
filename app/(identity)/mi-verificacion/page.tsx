import { Suspense } from "react";
import { cookies } from "next/headers";
import { VerificationStatusFlow } from "./VerificationStatusFlow";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

export default function VerificationStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ proposal?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <VerificationStatusLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function VerificationStatusLoader({
  searchParams,
}: {
  searchParams: Promise<{ proposal?: string }>;
}) {
  const { proposal } = await searchParams;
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
  return (
    <VerificationStatusFlow
      votarHref={
        proposal
          ? routes.autorizacion({ proposal })
          : roles.primaryCommunityId
            ? routes.propuestas({ community: roles.primaryCommunityId })
            : undefined
      }
    />
  );
}
