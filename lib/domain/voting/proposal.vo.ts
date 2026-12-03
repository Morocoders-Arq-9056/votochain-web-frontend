import { z } from "zod";

/**
 * Proposal lifecycle (Voting BC UC1/UC2/UC7 + reads). Statuses and ballot
 * options use the backend's language verbatim: Proposal DRAFT→OPEN→
 * CLOSED→TALLIED. Titles never cross from the server — ProposalResource
 * carries ids, status, options and the frozen quorum, never display text.
 */
export const ProposalSchema = z.object({
  proposalId: z.string().min(1),
  communityId: z.string().min(1),
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "TALLIED"]),
  options: z.array(z.string().min(1)).min(2),
  quorum: z
    .object({
      threshold: z.number(),
      basis: z.string().min(1),
    })
    .nullable(),
});

export type Proposal = z.infer<typeof ProposalSchema>;

export const DraftProposalSchema = z.object({
  communityId: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
});

export type DraftProposal = z.infer<typeof DraftProposalSchema>;

export type ProposalErrorCode =
  | "NOT_FOUND"
  | "NOT_ALLOWED"
  | "COMMUNITY_CLOSED"
  | "UNAVAILABLE"
  | "UNEXPECTED";

export type ProposalOutcome<T> =
  | { ok: true; value: T }
  | { ok: false; code: ProposalErrorCode };
