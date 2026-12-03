"use server";

import { revalidatePath } from "next/cache";
import { createProposalsService } from "@/lib/application/proposals";
import {
  communityPort,
  proposalPort,
} from "@/lib/infrastructure/api/composition";
import { routes } from "@/lib/ui/routes";

/**
 * Server actions for the proposal lifecycle (Voting BC UC1 draft,
 * UC2 open). Inbound adapters: they wire the application service to
 * the concrete port. No business rules here.
 */
export async function draftProposal(input: {
  communityId: string;
  options: string[];
}) {
  // Guía temprana (fail-open): si el estado es conocido y la comunidad no
  // acepta propuestas, se informa sin llamar a la red. El backend juzga.
  const standing = await communityPort().standing(input.communityId);
  if (standing && !standing.acceptsProposals) {
    return { ok: false as const, code: "COMMUNITY_CLOSED" as const };
  }
  const service = createProposalsService(proposalPort());
  const outcome = await service.draft(input);
  if (outcome.ok) revalidatePath(routes.propuestas());
  return outcome;
}

export async function openProposal(proposalId: string) {
  const service = createProposalsService(proposalPort());
  const outcome = await service.open(proposalId);
  if (outcome.ok) revalidatePath(routes.propuesta(proposalId));
  return outcome;
}
