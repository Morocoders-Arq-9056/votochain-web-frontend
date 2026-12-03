import { Suspense } from "react";
import { ProposalsContent } from "./ProposalsContent";
import { PROPOSALS_LOADING } from "@/lib/ui/copy";

export default function ProposalsPage({
  searchParams,
}: {
  searchParams: Promise<{ community?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={<p className="text-sm text-text-secondary">{PROPOSALS_LOADING}</p>}
    >
      <ProposalsContent searchParams={searchParams} />
    </Suspense>
  );
}
