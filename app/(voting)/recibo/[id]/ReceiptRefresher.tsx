"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { VoteStatus } from "@/lib/domain/voting/voter-receipt.vo";
import { RECEIPT_AUTO_REFRESH } from "@/lib/ui/copy";

const FINAL_STATUSES: VoteStatus[] = ["CONFIRMED", "FAILED"];

/**
 * Revalida el recibo mientras el voto está en curso (`SIGNED/QUEUED/SENT`).
 * En estado final no hace nada: el timeline ya es definitivo.
 */
export function ReceiptRefresher({
  status,
  intervalMs = 15000,
}: {
  status: VoteStatus;
  intervalMs?: number;
}) {
  const router = useRouter();

  useEffect(() => {
    if (FINAL_STATUSES.includes(status)) return;
    const timer = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(timer);
  }, [status, intervalMs, router]);

  if (FINAL_STATUSES.includes(status)) return null;
  return (
    <p role="status" className="mb-3 text-sm text-text-secondary">
      {RECEIPT_AUTO_REFRESH}
    </p>
  );
}
