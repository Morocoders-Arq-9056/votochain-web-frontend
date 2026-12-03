import { Suspense } from "react";
import { ExplorerContent } from "./ExplorerContent";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function ExplorerPage({
  params,
}: {
  params: Promise<{ txHash: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <ExplorerContent params={params} />
    </Suspense>
  );
}
