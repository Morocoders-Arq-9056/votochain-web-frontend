import type { ProposalPort } from "@/lib/domain/voting/ports";
import { DraftProposalSchema } from "@/lib/domain/voting/proposal.vo";

/**
 * Application service (Voting BC UC1 draft, UC2 open + reads). It
 * orchestrates: validates input as domain VOs, delegates to the port.
 * It holds no business rules of its own.
 */
export function createProposalsService(port: ProposalPort) {
  return {
    draft(input: { communityId: string; options: string[] }) {
      return port.draft(DraftProposalSchema.parse(input));
    },
    open(proposalId: string) {
      return port.open(proposalId);
    },
    list(input: {
      communityId: string;
      status?: "DRAFT" | "OPEN" | "CLOSED" | "TALLIED";
    }) {
      return port.list(input);
    },
    getById(proposalId: string) {
      return port.getById(proposalId);
    },
  };
}

export type ProposalsService = ReturnType<typeof createProposalsService>;
