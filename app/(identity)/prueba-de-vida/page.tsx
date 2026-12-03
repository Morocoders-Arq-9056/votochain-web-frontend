import { Suspense } from "react";
import { LivenessFlow } from "./LivenessFlow";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function LivenessPage({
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
      <LivenessLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function LivenessLoader({
  searchParams,
}: {
  searchParams: Promise<{ proposal?: string }>;
}) {
  const { proposal } = await searchParams;
  return <LivenessFlow proposal={proposal} />;
}
