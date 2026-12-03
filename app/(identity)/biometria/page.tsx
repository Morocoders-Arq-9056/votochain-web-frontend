import { Suspense } from "react";
import { BiometricFlow } from "./BiometricFlow";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function BiometricPage({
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
      <BiometricLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function BiometricLoader({
  searchParams,
}: {
  searchParams: Promise<{ proposal?: string }>;
}) {
  const { proposal } = await searchParams;
  return <BiometricFlow proposal={proposal} />;
}
