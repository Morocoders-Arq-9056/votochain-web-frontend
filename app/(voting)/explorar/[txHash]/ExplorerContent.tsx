import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { getFakeDb } from "@/lib/infrastructure/api/fake-db";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import { env } from "@/lib/infrastructure/env";
import {
  EXPLORER_BLOCK_LABEL,
  EXPLORER_CHOICE_LABEL,
  EXPLORER_DEMO_NOTE,
  EXPLORER_NOT_FOUND,
  EXPLORER_PROPOSAL_LABEL,
  EXPLORER_SIGNATURE_LABEL,
  EXPLORER_SIGNER_LABEL,
  EXPLORER_STATUS_LABEL,
  EXPLORER_TITLE,
  EXPLORER_TX_LABEL,
  EXPLORER_VIEW_RECEIPT,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

/**
 * Explorador mock (solo `USE_MOCK_API`): muestra la transacción simulada
 * desde el store. Con backend real esta ruta no existe: el recibo enlaza
 * al explorador público (`NEXT_PUBLIC_EXPLORER_URL`).
 */
export async function ExplorerContent({
  params,
}: {
  params: Promise<{ txHash: string }>;
}) {
  if (!env.USE_MOCK_API) notFound();
  const { txHash } = await params;
  const hash = decodeURIComponent(txHash);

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

  const receipt =
    (await getFakeDb()).receipts.find((r) => r.txHash === hash) ?? null;
  if (!receipt) {
    return (
      <IdentityTemplate
        title={EXPLORER_TITLE}
        description={EXPLORER_DEMO_NOTE}
        nav={roleAwareNav(roles, "vote")}
      >
        <p role="alert" className="text-sm text-danger">
          {EXPLORER_NOT_FOUND}
        </p>
      </IdentityTemplate>
    );
  }

  const digits = hash.replace(/[^0-9a-f]/gi, "");
  const block = (
    parseInt(digits.slice(-8), 16) % 9_000_000 +
    1_000_000
  ).toString();
  const signature = `0xSIG${digits.slice(0, 8)}…${digits.slice(-8)}`;

  const rows: Array<[string, string]> = [
    [EXPLORER_BLOCK_LABEL, `#${block}`],
    [EXPLORER_TX_LABEL, hash],
    [EXPLORER_SIGNER_LABEL, receipt.voterAddress],
    [EXPLORER_PROPOSAL_LABEL, receipt.proposalId],
    [EXPLORER_CHOICE_LABEL, receipt.choice],
    [EXPLORER_STATUS_LABEL, receipt.status],
    [EXPLORER_SIGNATURE_LABEL, signature],
  ];

  return (
    <IdentityTemplate
      title={EXPLORER_TITLE}
      description={EXPLORER_DEMO_NOTE}
      nav={roleAwareNav(roles, "vote")}
    >
      <dl className="flex w-full flex-col gap-3 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-text-secondary">{label}</dt>
            <dd className="break-all text-sm font-semibold text-text-primary">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <Link
        href={routes.recibo(receipt.voteId)}
        className="rounded-field bg-brand-primary px-4 py-3 text-center text-sm font-semibold text-white"
      >
        {EXPLORER_VIEW_RECEIPT}
      </Link>
    </IdentityTemplate>
  );
}
