import { Suspense } from "react";
import { DocumentFlow } from "./DocumentFlow";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function DocumentPage({
  searchParams,
}: {
  searchParams: Promise<{ proposal?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <DocumentLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function DocumentLoader({
  searchParams,
}: {
  searchParams: Promise<{ proposal?: string }>;
}) {
  const { proposal } = await searchParams;
  return <DocumentFlow proposal={proposal} />;
}
