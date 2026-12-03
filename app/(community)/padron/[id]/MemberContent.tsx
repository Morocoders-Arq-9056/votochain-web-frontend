import { notFound } from "next/navigation";
import { MemberDetailFlow } from "./MemberDetailFlow";
import { createMembershipService } from "@/lib/application/membership";
import { membershipPort } from "@/lib/infrastructure/api/composition";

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

  return <MemberDetailFlow record={record} eligibility={eligibility} />;
}
