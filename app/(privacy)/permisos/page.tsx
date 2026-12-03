import { Suspense } from "react";
import { PermissionsContent } from "./PermissionsContent";
import { CONSENT_LOADING } from "@/lib/ui/copy";

export default function PermissionsPage() {
  return (
    <Suspense
      fallback={<p className="text-sm text-text-secondary">{CONSENT_LOADING}</p>}
    >
      <PermissionsContent />
    </Suspense>
  );
}
