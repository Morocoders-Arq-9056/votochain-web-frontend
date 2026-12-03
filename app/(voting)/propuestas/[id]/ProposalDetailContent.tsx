import { notFound } from "next/navigation";
import { VotingTemplate } from "@/components/templates/VotingTemplate";
import { createProposalsService } from "@/lib/application/proposals";
import { proposalPort } from "@/lib/infrastructure/api/composition";
import {
  NAV_ADMIN_COMMUNITY,
  NAV_ADMIN_PADRON,
  NAV_ADMIN_PANEL,
  NAV_ADMIN_PROPOSALS,
  PROPOSALS_DESCRIPTION,
  PROPOSALS_DETAIL_TITLE,
  PROPOSALS_ERROR,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { ProposalDetailFlow } from "./ProposalDetailFlow";

export async function ProposalDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = createProposalsService(proposalPort());
  let proposal: Awaited<ReturnType<typeof service.getById>>;
  try {
    proposal = await service.getById(id);
  } catch {
    proposal = null;
    return (
      <VotingTemplate
        eyebrow="Administrador / Votación"
        title={PROPOSALS_DETAIL_TITLE}
        subtitle={PROPOSALS_DESCRIPTION}
        sidebarLabel="Administrador"
        sidebarItems={[
          { href: routes.home(), label: NAV_ADMIN_PANEL },
          { href: routes.padron(), label: NAV_ADMIN_PADRON },
          { href: routes.propuesta(id), label: NAV_ADMIN_PROPOSALS, active: true },
          { href: routes.permisos(), label: NAV_ADMIN_COMMUNITY },
        ]}
        actorLine="Condominio Los Olivos"
      >
        <p role="alert" className="text-sm text-danger">
          {PROPOSALS_ERROR}
        </p>
      </VotingTemplate>
    );
  }
  if (!proposal) notFound();

  return (
    <VotingTemplate
      eyebrow="Administrador / Votación"
      title={PROPOSALS_DETAIL_TITLE}
      subtitle={PROPOSALS_DESCRIPTION}
      sidebarLabel="Administrador"
      sidebarItems={[
        { href: routes.home(), label: NAV_ADMIN_PANEL },
        { href: routes.padron(), label: NAV_ADMIN_PADRON },
        { href: routes.propuesta(id), label: NAV_ADMIN_PROPOSALS, active: true },
        { href: routes.permisos(), label: NAV_ADMIN_COMMUNITY },
      ]}
      actorLine="Condominio Los Olivos"
    >
      <ProposalDetailFlow proposal={proposal} />
    </VotingTemplate>
  );
}
