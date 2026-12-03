import { AuthorizationFlow } from "./AuthorizationFlow";
import { cookies } from "next/headers";
import Link from "next/link";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { createRequestAuthorizationService } from "@/lib/application/request-authorization";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  authorizationPort,
  communityPort,
  managedUsersPort,
  membershipPort,
  proposalPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import {
  AUTHORIZATION_COMMUNITY_CLOSED,
  AUTHORIZATION_GUIDE_CTA,
  AUTHORIZATION_GUIDE_DETAIL,
  AUTHORIZATION_GUIDE_TITLE,
} from "@/lib/ui/copy";
import { checklistCriteria } from "@/lib/ui/checklist";
import { routes } from "@/lib/ui/routes";

export async function AuthorizationContent({
  searchParams,
}: {
  searchParams: Promise<{ caso?: string | string[]; proposal?: string }>;
}) {
  const { caso, proposal } = await searchParams;
  const jar = await cookies();
  const personId = jar.get("personId")?.value ?? "";
  const roles = await createViewerRolesService({
    membership: membershipPort(),
    managedUsers: managedUsersPort(),
  })
    .resolve({ personId, email: jar.get("email")?.value ?? "" })
    .catch(() => ANONYMOUS_ROLES);
  const nav = roleAwareNav(roles, "vote");
  if (!proposal) {
    const community = roles.primaryCommunityId ?? undefined;
    return (
      <IdentityTemplate
        title={AUTHORIZATION_GUIDE_TITLE}
        description={AUTHORIZATION_GUIDE_DETAIL}
        nav={nav}
      >
        <Link
          href={routes.propuestas(community ? { community } : undefined)}
          className="rounded-field bg-brand-primary px-4 py-3 text-center text-sm font-semibold text-white"
        >
          {AUTHORIZATION_GUIDE_CTA}
        </Link>
      </IdentityTemplate>
    );
  }
  if (!personId) {
    return (
      <AuthorizationFlow
        criteria={checklistCriteria(undefined)}
        outcome={{ kind: "DENIED", reason: "No se emitió ninguna autorización." }}
        proposalId={proposal ?? ""}
        nav={nav}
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
        nav={nav}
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
      nav={nav}
    />
  );
}
