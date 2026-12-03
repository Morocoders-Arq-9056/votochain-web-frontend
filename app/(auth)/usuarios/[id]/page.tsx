import { Suspense } from "react";
import { UserContent } from "./UserContent";
import { USERS_LOADING } from "@/lib/ui/copy";

export default function ManagedUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-text-secondary">{USERS_LOADING}</p>
      }
    >
      <UserContentLoader params={params} />
    </Suspense>
  );
}

async function UserContentLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserContent userId={id} />;
}
