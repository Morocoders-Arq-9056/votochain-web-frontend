import { VotingTemplate } from "@/components/templates/VotingTemplate";
import { ProposalDraftForm } from "@/components/organisms/ProposalDraftForm";
import { ProposalList } from "@/components/organisms/ProposalList";
import { roleAwareNav, toSidebarItems } from "@/components/organisms/identityNav";
import { createProposalsService } from "@/lib/application/proposals";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import { proposalPort } from "@/lib/infrastructure/api/composition";
import {
  communityPort,
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { canManageProposals } from "@/lib/ui/proposals-access";
import {
  PROPOSALS_DESCRIPTION,
  PROPOSALS_EMPTY,
  PROPOSALS_ERROR,
  PROPOSALS_NOT_ALLOWED,
  PROPOSALS_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

export async function ProposalsContent({
  searchParams,
}: {
  searchParams: Promise<{ community?: string | string[] }>;
}) {
  const { community } = await searchParams;
  const communityId = typeof community === "string" ? community : "";

  const jar = await cookies();
  const [roles, communities] = await Promise.all([
    createViewerRolesService({
      membership: membershipPort(),
      managedUsers: managedUsersPort(),
    })
      .resolve({
        personId: jar.get("personId")?.value ?? "",
        email: jar.get("email")?.value ?? "",
      })
      .catch(() => ANONYMOUS_ROLES),
    communityPort()
      .list()
      .catch(() => []),
  ]);
  if (!communityId && roles.primaryCommunityId) {
    redirect(routes.propuestas({ community: roles.primaryCommunityId }));
  }
  const sidebarItems = toSidebarItems(roleAwareNav(roles, "vote"));

  const service = createProposalsService(proposalPort());
  let proposals: Awaited<ReturnType<typeof service.list>> = [];
  let loadError: string | null = null;
  if (communityId) {
    try {
      proposals = await service.list({ communityId });
    } catch {
      loadError = PROPOSALS_ERROR;
    }
  }

  return (
    <VotingTemplate
      eyebrow="Administrador / Votación"
      title={PROPOSALS_TITLE}
      subtitle={PROPOSALS_DESCRIPTION}
      sidebarLabel="Administrador"
      sidebarItems={sidebarItems}
      actorLine="Condominio Los Olivos"
    >
      {communityId && !canManageProposals(roles, communityId) ? (
        <p role="note" className="text-sm text-text-secondary">
          {PROPOSALS_NOT_ALLOWED}
        </p>
      ) : (
        <ProposalDraftForm
          defaultCommunityId={communityId || undefined}
          communities={communities.map((c) => c.communityId)}
        />
      )}
      {loadError ? (
        <p role="alert" className="text-sm text-danger">
          {loadError}
        </p>
      ) : proposals.length === 0 ? (
        <p role="status" className="text-sm text-text-secondary">
          {PROPOSALS_EMPTY}
        </p>
      ) : (
        <ProposalList proposals={proposals} />
      )}
    </VotingTemplate>
  );
}
