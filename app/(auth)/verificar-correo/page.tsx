import { Suspense } from "react";
import { VerifyEmailContent } from "./VerifyEmailContent";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; motivo?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-base text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}
