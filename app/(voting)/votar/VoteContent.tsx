import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { VoteFlow } from "./VoteFlow";
import { createProposalsService } from "@/lib/application/proposals";
import { proposalPort } from "@/lib/infrastructure/api/composition";
import {
  PROPOSALS_NO_RULE,
  PROPOSALS_RULE_PREFIX,
  PROPOSALS_VOTER_PREFIX,
} from "@/lib/ui/copy";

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
  if (!authorization) notFound();

  const personId = (await cookies()).get("personId")?.value ?? "";
  let proposalTitle = authorization;
  let frozenRule = PROPOSALS_NO_RULE;
  if (proposal) {
    const service = createProposalsService(proposalPort());
    const detail = await service.getById(proposal);
    if (detail) {
      proposalTitle = detail.proposalId;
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
    />
  );
}
