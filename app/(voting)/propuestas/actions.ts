"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createProposalsService } from "@/lib/application/proposals";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  communityPort,
  managedUsersPort,
  membershipPort,
  proposalPort,
} from "@/lib/infrastructure/api/composition";
import { canManageProposals } from "@/lib/ui/proposals-access";
import { routes } from "@/lib/ui/routes";

/**
 * Server actions for the proposal lifecycle (Voting BC UC1 draft,
 * UC2 open). Inbound adapters: they wire the application service to
 * the concrete port and return a result the UI can render.
 *
 * Mock/UX guard: solo la directiva con membresía ACTIVE crea y abre.
 * Fail-open: si los roles no se pueden resolver, se permite y juzga el
 * backend real (403 → NOT_ALLOWED).
 */
async function viewerCanManage(communityId: string): Promise<boolean> {
  try {
    const jar = await cookies();
    const roles = await createViewerRolesService({
      membership: membershipPort(),
      managedUsers: managedUsersPort(),
    }).resolve({
      personId: jar.get("personId")?.value ?? "",
      email: jar.get("email")?.value ?? "",
    });
    return canManageProposals(roles, communityId);
  } catch {
    return true;
  }
}

export async function draftProposal(input: {
  communityId: string;
  options: string[];
}) {
  if (!(await viewerCanManage(input.communityId))) {
    return { ok: false as const, code: "NOT_ALLOWED" as const };
  }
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
  const proposal = await proposalPort().getById(proposalId).catch(() => null);
  if (!proposal) {
    return { ok: false as const, code: "NOT_FOUND" as const };
  }
  if (!(await viewerCanManage(proposal.communityId))) {
    return { ok: false as const, code: "NOT_ALLOWED" as const };
  }
  const service = createProposalsService(proposalPort());
  const outcome = await service.open(proposalId);
  if (outcome.ok) revalidatePath(routes.propuesta(proposalId));
  return outcome;
}
