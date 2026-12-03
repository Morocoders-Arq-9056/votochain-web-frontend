import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { MemberDetailFlow } from "./MemberDetailFlow";
import { createMembershipService } from "@/lib/application/membership";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

export async function MemberContent({
  membershipId,
}: {
  membershipId: string;
}) {
  const port = membershipPort();
  const record = await port.getById(membershipId).catch(() => null);
  if (!record) notFound();

  const service = createMembershipService(port);
  const eligibility = await service
    .judgeEligibility({
      personId: record.personId,
      communityId: record.communityId,
    })
    .catch(() => null);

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
    <MemberDetailFlow
      record={record}
      eligibility={eligibility}
      nav={roleAwareNav(roles, "dashboard")}
    />
  );
}
