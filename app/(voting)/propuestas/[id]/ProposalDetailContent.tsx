import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { VotingTemplate } from "@/components/templates/VotingTemplate";
import { roleAwareNav, toSidebarItems } from "@/components/organisms/identityNav";
import { createProposalsService } from "@/lib/application/proposals";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  proposalPort,
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import {
  PROPOSALS_DESCRIPTION,
  PROPOSALS_DETAIL_TITLE,
  PROPOSALS_ERROR,
} from "@/lib/ui/copy";
import { canManageProposals } from "@/lib/ui/proposals-access";
import { ProposalDetailFlow } from "./ProposalDetailFlow";

export async function ProposalDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const jar = await cookies();
  const roles = await createViewerRolesService({
    membership: membershipPort(),
    managedUsers: managedUsersPort(),
  })
    .resolve({
      personId: jar.get("personId")?.value ?? "",
      email: jar.get("email")?.value ?? "",
    })
    .catch(() => ANONYMOUS_ROLES);
  const sidebarItems = toSidebarItems(roleAwareNav(roles, "vote"));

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
        sidebarItems={sidebarItems}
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
      sidebarItems={sidebarItems}
      actorLine="Condominio Los Olivos"
    >
      <ProposalDetailFlow
        proposal={proposal}
        canOpen={canManageProposals(roles, proposal.communityId)}
      />
    </VotingTemplate>
  );
}
