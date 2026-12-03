import { VotingTemplate } from "@/components/templates/VotingTemplate";
import { ProposalDraftForm } from "@/components/organisms/ProposalDraftForm";
import { ProposalList } from "@/components/organisms/ProposalList";
import { createProposalsService } from "@/lib/application/proposals";
import { proposalPort } from "@/lib/infrastructure/api/composition";
import {
  NAV_ADMIN_COMMUNITY,
  NAV_ADMIN_PADRON,
  NAV_ADMIN_PANEL,
  NAV_ADMIN_PROPOSALS,
  PROPOSALS_DESCRIPTION,
  PROPOSALS_EMPTY,
  PROPOSALS_ERROR,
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
      sidebarItems={[
        { href: routes.home(), label: NAV_ADMIN_PANEL },
        { href: routes.padron(), label: NAV_ADMIN_PADRON },
        { href: routes.propuestas(), label: NAV_ADMIN_PROPOSALS, active: true },
        { href: routes.permisos(), label: NAV_ADMIN_COMMUNITY },
      ]}
      actorLine="Condominio Los Olivos"
    >
      <ProposalDraftForm />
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
