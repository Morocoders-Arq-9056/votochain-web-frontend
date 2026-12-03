import { Suspense } from "react";
import { DocumentResultContent } from "./DocumentResultContent";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function DocumentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ documentRef?: string; proposal?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-base text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <DocumentResultContent searchParams={searchParams} />
    </Suspense>
  );
}
