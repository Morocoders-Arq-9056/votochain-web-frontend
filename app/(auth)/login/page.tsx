import { Suspense } from "react";
import { LoginContent } from "./LoginContent";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ verificado?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-base text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
