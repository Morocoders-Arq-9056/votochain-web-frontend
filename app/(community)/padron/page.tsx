import { Suspense } from "react";
import { PadronContent } from "./PadronContent";
import { ROSTER_LOADING } from "@/lib/ui/copy";

export default function MembershipRollPage({
  searchParams,
}: {
  searchParams: Promise<{ community?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{ROSTER_LOADING}</p>
      }
    >
      <PadronContent searchParams={searchParams} />
    </Suspense>
  );
}
