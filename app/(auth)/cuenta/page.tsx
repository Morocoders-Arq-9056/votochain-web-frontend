import { Suspense } from "react";
import { AccountContent } from "./AccountContent";
import { ENTER_CODE_LOADING } from "@/lib/ui/copy";

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <p className="text-base text-text-secondary">{ENTER_CODE_LOADING}</p>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
