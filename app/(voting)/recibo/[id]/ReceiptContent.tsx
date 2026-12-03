import { notFound } from "next/navigation";
import { VoteReceiptTimeline } from "@/components/organisms/VoteReceiptTimeline";
import {
  proposalPort,
  voteDeliveryPort,
} from "@/lib/infrastructure/api/composition";
import { env } from "@/lib/infrastructure/env";
import { explorerTxUrl } from "@/lib/ui/explorer";
import { getProposalDisplay } from "@/lib/ui/proposal-display";
import { routes } from "@/lib/ui/routes";
import { ReceiptRefresher } from "./ReceiptRefresher";

export async function ReceiptContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const receipt = await voteDeliveryPort().getReceiptById(id);
  if (!receipt) notFound();

  // Los títulos nunca cruzan desde el servidor: el proposalId es el
  // identificador estable que se muestra (ver ProposalList).
  const proposal = await proposalPort()
    .getById(receipt.proposalId)
    .catch(() => null);
  const proposalOpen = proposal?.status === "OPEN";

  return (
    <>
      <ReceiptRefresher status={receipt.status} />
      <VoteReceiptTimeline
        proposal={getProposalDisplay(receipt.proposalId).title}
        receipt={receipt}
        explorerUrl={
          receipt.txHash
            ? (env.USE_MOCK_API
                ? routes.explorar(receipt.txHash)
                : explorerTxUrl(env.NEXT_PUBLIC_EXPLORER_URL, receipt.txHash))
            : undefined
        }
        proposalOpen={proposalOpen}
        retryHref={
          proposalOpen
            ? routes.autorizacion({ proposal: receipt.proposalId })
            : undefined
        }
      />
    </>
  );
}
