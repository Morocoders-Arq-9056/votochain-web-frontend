import { Suspense } from "react";
import { ProposalDetailContent } from "./ProposalDetailContent";
import { PROPOSALS_LOADING } from "@/lib/ui/copy";

export default function ProposalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="text-sm text-text-secondary">{PROPOSALS_LOADING}</p>}
    >
      <ProposalDetailContent params={params} />
    </Suspense>
  );
}
