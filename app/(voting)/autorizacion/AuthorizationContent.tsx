import { AuthorizationFlow } from "./AuthorizationFlow";
import { cookies } from "next/headers";
import { createRequestAuthorizationService } from "@/lib/application/request-authorization";
import {
  authorizationPort,
  communityPort,
  proposalPort,
} from "@/lib/infrastructure/api/composition";
import { AUTHORIZATION_COMMUNITY_CLOSED } from "@/lib/ui/copy";
import { checklistCriteria } from "@/lib/ui/checklist";

export async function AuthorizationContent({
  searchParams,
}: {
  searchParams: Promise<{ caso?: string | string[]; proposal?: string }>;
}) {
  const { caso, proposal } = await searchParams;
  const personId = (await cookies()).get("personId")?.value ?? "";
  if (!proposal || !personId) {
    return (
      <AuthorizationFlow
        criteria={checklistCriteria(undefined)}
        outcome={{ kind: "DENIED", reason: "No se emitió ninguna autorización." }}
        proposalId={proposal ?? ""}
      />
    );
  }
  // Guía temprana (fail-open): si la comunidad es conocida y no acepta
  // miembros, la autorización es imposible; se informa sin pedirla.
  const communityId = await proposalPort()
    .getById(proposal)
    .then((found) => found?.communityId ?? "")
    .catch(() => "");
  if (communityId) {
    const standing = await communityPort().standing(communityId);
    if (standing && !standing.acceptsMembers) {
      return (
        <AuthorizationFlow
          criteria={checklistCriteria(undefined)}
          outcome={{ kind: "DENIED", reason: AUTHORIZATION_COMMUNITY_CLOSED }}
          proposalId={proposal}
        />
      );
    }
  }
  const service = createRequestAuthorizationService(
    authorizationPort(typeof caso === "string" ? caso : undefined),
  );
  const { outcome, snapshot } = await service.request({
    proposalId: proposal,
    personId,
  });

  return (
    <AuthorizationFlow
      criteria={checklistCriteria(snapshot)}
      outcome={outcome}
      proposalId={proposal}
    />
  );
}
