import type { AuthorizationFacts } from "@/lib/domain/voting/authorization-facts.vo";
import type { CastVoteCommand } from "@/lib/domain/voting/cast-vote.vo";
import type {
  CloseProposalCommand,
  CloseProposalOutcome,
  CloseStep,
} from "@/lib/domain/voting/close-proposal.vo";
import type {
  DraftProposal,
  Proposal,
  ProposalOutcome,
} from "@/lib/domain/voting/proposal.vo";
import type { TallyResult } from "@/lib/domain/voting/tally.vo";
import type { VoteCastErrorCode } from "@/lib/domain/voting/vote-cast-error";
import type { VoterReceipt } from "@/lib/domain/voting/voter-receipt.vo";

/**
 * Ports declared by the domain and implemented by infrastructure. The
 * application layer depends on these, never on HTTP.
 */
export interface VoteDeliveryPort {
  castVote(command: CastVoteCommand): Promise<VoterReceipt>;
  getReceipt(
    proposalId: string,
    voterAddress: string,
  ): Promise<VoterReceipt | null>;
  getReceiptById(voteId: string): Promise<VoterReceipt | null>;
}

export interface AuthorizationPort {
  request(input: {
    proposalId: string;
    personId: string;
  }): Promise<AuthorizationFacts>;
}

export interface TallyPort {
  getTally(proposalId: string): Promise<TallyResult>;
  closeProposal(command: CloseProposalCommand): Promise<CloseProposalOutcome>;
  closeStep(proposalId: string): Promise<{ step: CloseStep }>;
}

/**
 * Proposal lifecycle port (Voting BC UC1 draft, UC2 open + reads).
 * Scrutiny and closing live in TallyPort — different reasons to change
 * (ISP): this port owns the proposal from draft to open.
 */
export interface ProposalPort {
  draft(command: DraftProposal): Promise<ProposalOutcome<Proposal>>;
  open(proposalId: string): Promise<ProposalOutcome<Proposal>>;
  list(input: {
    communityId: string;
    status?: "DRAFT" | "OPEN" | "CLOSED" | "TALLIED";
  }): Promise<Proposal[]>;
  getById(proposalId: string): Promise<Proposal | null>;
}

export type CastVoteOutcome =
  | { ok: true; receipt: VoterReceipt }
  | { ok: false; code: VoteCastErrorCode };
