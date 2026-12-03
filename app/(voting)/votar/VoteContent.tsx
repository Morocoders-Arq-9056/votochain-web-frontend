import Link from "next/link";
import { cookies } from "next/headers";
import { VoteFlow } from "./VoteFlow";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { createProposalsService } from "@/lib/application/proposals";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import { proposalPort } from "@/lib/infrastructure/api/composition";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { getProposalDisplay } from "@/lib/ui/proposal-display";
import {
  PROPOSALS_NO_RULE,
  PROPOSALS_RULE_PREFIX,
  PROPOSALS_VOTER_PREFIX,
  VOTE_GUIDE_CTA,
  VOTE_GUIDE_DETAIL,
  VOTE_GUIDE_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

export async function VoteContent({
  searchParams,
}: {
  searchParams: Promise<{
    authorization?: string;
    proposal?: string;
    validUntil?: string;
  }>;
}) {
  const { authorization, proposal, validUntil } = await searchParams;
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

  if (!authorization) {
    const community = roles.primaryCommunityId ?? undefined;
    return (
      <IdentityTemplate
        title={VOTE_GUIDE_TITLE}
        description={VOTE_GUIDE_DETAIL}
        nav={roleAwareNav(roles, "vote")}
      >
        <Link
          href={routes.propuestas(community ? { community } : undefined)}
          className="rounded-field bg-brand-primary px-4 py-3 text-center text-sm font-semibold text-white"
        >
          {VOTE_GUIDE_CTA}
        </Link>
      </IdentityTemplate>
    );
  }

  const personId = jar.get("personId")?.value ?? "";
  let proposalTitle = authorization;
  let frozenRule = PROPOSALS_NO_RULE;
  if (proposal) {
    const service = createProposalsService(proposalPort());
    const detail = await service.getById(proposal);
    if (detail) {
      proposalTitle = getProposalDisplay(detail.proposalId).title;
      frozenRule = detail.quorum
        ? `${PROPOSALS_RULE_PREFIX}: ${detail.quorum.threshold} sobre ${detail.quorum.basis}`
        : PROPOSALS_NO_RULE;
    }
  }

  return (
    <VoteFlow
      authorizationId={authorization}
      proposalTitle={proposalTitle}
      frozenRule={frozenRule}
      voterSummary={
        personId ? `${PROPOSALS_VOTER_PREFIX} · ${personId}` : PROPOSALS_VOTER_PREFIX
      }
      validUntil={validUntil ?? ""}
      nav={roleAwareNav(roles, "vote")}
    />
  );
}
