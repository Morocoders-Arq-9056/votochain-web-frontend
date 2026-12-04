import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { RosterTable } from "@/components/organisms/RosterTable";
import { CommunityPicker } from "@/components/molecules/CommunityPicker";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { OwnMembershipRequest } from "./OwnMembershipRequest";
import { createMembershipService } from "@/lib/application/membership";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  communityPort,
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ROSTER_ACTIVE_TITLE,
  ROSTER_COUNT,
  ROSTER_DESCRIPTION,
  ROSTER_EMPTY,
  ROSTER_ERROR,
  ROSTER_PENDING_EMPTY,
  ROSTER_PENDING_TITLE,
  ROSTER_TITLE,
} from "@/lib/ui/copy";
import { isCommunityLeadOf, partitionRoster } from "@/lib/ui/member-actions";
import { routes } from "@/lib/ui/routes";
import { RegisterMemberFlow } from "./RegisterMemberFlow";
import { requestOwnMembership } from "./actions";

export async function PadronContent({
  searchParams,
}: {
  searchParams: Promise<{ community?: string | string[] }>;
}) {
  const { community } = await searchParams;
  const communityId = typeof community === "string" ? community : "";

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
  const nav = roleAwareNav(roles, "dashboard");
  if (!communityId && roles.primaryCommunityId) {
    redirect(routes.padron({ community: roles.primaryCommunityId }));
  }

  if (!communityId) {
    const communities = await communityPort()
      .list()
      .catch(() => []);
    return (
      <IdentityTemplate
        title={ROSTER_TITLE}
        description={ROSTER_DESCRIPTION}
        nav={nav}
      >
        <CommunityPicker communities={communities} />
      </IdentityTemplate>
    );
  }

  const service = createMembershipService(membershipPort());
  let records: Awaited<ReturnType<typeof service.roster>>;
  try {
    records = await service.roster(communityId);
  } catch {
    return (
      <IdentityTemplate
        title={ROSTER_TITLE}
        description={ROSTER_DESCRIPTION}
        nav={nav}
      >
        <p role="alert" className="text-sm text-danger">
          {ROSTER_ERROR}
        </p>
      </IdentityTemplate>
    );
  }

  return (
    <IdentityTemplate
      title={ROSTER_TITLE}
      description={ROSTER_DESCRIPTION}
      nav={nav}
    >
      {isCommunityLeadOf(roles, communityId) && (
        <RegisterMemberFlow communityId={communityId} />
      )}
      <OwnMembershipRequest
        communityId={communityId}
        ownStatus={
          roles.memberships.find((m) => m.communityId === communityId)?.status ?? null
        }
        canSelfJoin={!roles.isSystemAdmin}
        onRequest={requestOwnMembership}
      />
      {(() => {
        if (records.length === 0) {
          return (
            <p role="status" className="text-sm text-text-secondary">
              {ROSTER_EMPTY}
            </p>
          );
        }
        const { active, pending } = partitionRoster(records);
        return (
          <>
            <section
              aria-label={ROSTER_ACTIVE_TITLE}
              className="flex w-full flex-col gap-2"
            >
              <h2 className="text-sm font-semibold text-text-primary">
                {ROSTER_ACTIVE_TITLE} ({active.length})
              </h2>
              {active.length === 0 ? (
                <p role="status" className="text-sm text-text-secondary">
                  {ROSTER_EMPTY}
                </p>
              ) : (
                <>
                  <RosterTable records={active} />
                  <p className="text-xs text-text-secondary">
                    {active.length} {ROSTER_COUNT}
                  </p>
                </>
              )}
            </section>
            {pending.length > 0 && (
              <section
                aria-label={ROSTER_PENDING_TITLE}
                className="flex w-full flex-col gap-2"
              >
                <h2 className="text-sm font-semibold text-text-primary">
                  {ROSTER_PENDING_TITLE} ({pending.length})
                </h2>
                <RosterTable records={pending} />
              </section>
            )}
            {pending.length === 0 && active.length > 0 && (
              <p role="status" className="text-sm text-text-secondary">
                {ROSTER_PENDING_EMPTY}
              </p>
            )}
          </>
        );
      })()}
    </IdentityTemplate>
  );
}
