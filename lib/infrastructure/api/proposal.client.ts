import { z } from "zod";
import type { ProposalPort } from "@/lib/domain/voting/ports";
import {
  ProposalSchema,
  type Proposal,
  type ProposalOutcome,
} from "@/lib/domain/voting/proposal.vo";
import { ApiError, apiFetch } from "@/lib/infrastructure/api-client";
import { toProposalErrorCode } from "@/lib/infrastructure/api/proposal-error-mapping";

/**
 * Wire shape of the Voting BC (ProposalResource). Never leaves
 * infrastructure: status/options are validated into the domain VO.
 */
export type ProposalResource = {
  proposalId: string;
  communityId: string;
  status: string;
  options: string[];
  quorum: { threshold: number; basis: string } | null;
  tally: unknown;
};

const ProposalResourceSchema = z.object({
  proposalId: z.string().min(1),
  communityId: z.string().min(1),
  status: z.string().min(1),
  options: z.array(z.string()),
  quorum: z
    .object({ threshold: z.number(), basis: z.string() })
    .nullable(),
  tally: z.unknown(),
});

function toProposal(dto: ProposalResource): Proposal {
  return ProposalSchema.parse({
    proposalId: dto.proposalId,
    communityId: dto.communityId,
    status: dto.status,
    options: dto.options,
    quorum: dto.quorum,
  });
}

function toOutcome(
  run: () => Promise<unknown>,
): Promise<ProposalOutcome<Proposal>> {
  return run()
    .then((raw) => ({
      ok: true as const,
      value: toProposal(ProposalResourceSchema.parse(raw)),
    }))
    .catch((error) => {
      if (error instanceof ApiError) {
        return {
          ok: false as const,
          code: toProposalErrorCode(error.status),
        };
      }
      return { ok: false as const, code: "UNAVAILABLE" as const };
    });
}

/**
 * Adapter for the proposal lifecycle (UC1 draft, UC2 open, reads).
 * Closing and tallying stay in tally.client.ts (TallyPort).
 */
export class HttpProposalAdapter implements ProposalPort {
  async draft(command: {
    communityId: string;
    options: string[];
  }): Promise<ProposalOutcome<Proposal>> {
    return toOutcome(() =>
      apiFetch<unknown>("/proposals", {
        method: "POST",
        body: JSON.stringify(command),
      }),
    );
  }

  async open(proposalId: string): Promise<ProposalOutcome<Proposal>> {
    return toOutcome(() =>
      apiFetch<unknown>(`/proposals/${encodeURIComponent(proposalId)}/open`, {
        method: "POST",
      }),
    );
  }

  async list(input: {
    communityId: string;
    status?: "DRAFT" | "OPEN" | "CLOSED" | "TALLIED";
  }): Promise<Proposal[]> {
    const params = new URLSearchParams({ communityId: input.communityId });
    if (input.status) params.set("status", input.status);
    const dtos = await apiFetch<ProposalResource[]>(
      `/proposals?${params.toString()}`,
    );
    return z.array(ProposalResourceSchema).parse(dtos).map(toProposal);
  }

  async getById(proposalId: string): Promise<Proposal | null> {
    try {
      const dto = await apiFetch<ProposalResource>(
        `/proposals/${encodeURIComponent(proposalId)}`,
      );
      return toProposal(ProposalResourceSchema.parse(dto));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  }
}
