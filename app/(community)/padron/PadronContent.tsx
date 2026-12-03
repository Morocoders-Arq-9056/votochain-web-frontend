import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { RosterTable } from "@/components/organisms/RosterTable";
import { identityNav } from "@/components/organisms/identityNav";
import { createMembershipService } from "@/lib/application/membership";
import { membershipPort } from "@/lib/infrastructure/api/composition";
import {
  ROSTER_COUNT,
  ROSTER_DESCRIPTION,
  ROSTER_EMPTY,
  ROSTER_ERROR,
  ROSTER_TITLE,
} from "@/lib/ui/copy";
import { RegisterMemberFlow } from "./RegisterMemberFlow";

export async function PadronContent({
  searchParams,
}: {
  searchParams: Promise<{ community?: string | string[] }>;
}) {
  const { community } = await searchParams;
  const communityId = typeof community === "string" ? community : "";

  if (!communityId) {
    return (
      <IdentityTemplate
        title={ROSTER_TITLE}
        description={ROSTER_DESCRIPTION}
        nav={identityNav("dashboard")}
      >
        <p role="status" className="text-sm text-text-secondary">
          {ROSTER_EMPTY}
        </p>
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
        nav={identityNav("dashboard")}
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
      nav={identityNav("dashboard")}
    >
      <RegisterMemberFlow communityId={communityId} />
      {records.length === 0 ? (
        <p role="status" className="text-sm text-text-secondary">
          {ROSTER_EMPTY}
        </p>
      ) : (
        <>
          <RosterTable records={records} />
          <p className="text-xs text-text-secondary">
            {records.length} {ROSTER_COUNT}
          </p>
        </>
      )}
    </IdentityTemplate>
  );
}
