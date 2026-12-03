import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { identityNav } from "@/components/organisms/identityNav";
import { loadConsentStates, loadErasureStanding } from "./actions";
import { PermissionsFlow } from "./PermissionsFlow";
import { ErasureFlow } from "./ErasureFlow";
import { CONSENT_DESCRIPTION, CONSENT_TITLE } from "@/lib/ui/copy";

export async function PermissionsContent() {
  const [initial, erasure] = await Promise.all([
    loadConsentStates(),
    loadErasureStanding().catch(() => ({
      standing: "NONE" as const,
      pending: [],
      confirmed: [],
    })),
  ]);
  return (
    <IdentityTemplate
      title={CONSENT_TITLE}
      description={CONSENT_DESCRIPTION}
      nav={identityNav("account")}
    >
      <div className="flex w-full flex-col gap-4">
        <PermissionsFlow initial={initial} />
        <ErasureFlow initial={erasure} />
      </div>
    </IdentityTemplate>
  );
}
