import { Suspense } from "react";
import { MemberContent } from "./MemberContent";
import { ROSTER_LOADING } from "@/lib/ui/copy";

export default function MemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{ROSTER_LOADING}</p>
      }
    >
      <MemberContentLoader params={params} />
    </Suspense>
  );
}

async function MemberContentLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MemberContent membershipId={id} />;
}
