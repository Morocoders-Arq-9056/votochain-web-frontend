"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import type { ErasureStandingAnswer } from "@/lib/domain/consent/erasure.vo";
import {
  ERASURE_ALREADY_OPEN,
  ERASURE_CANCEL,
  ERASURE_COMPLETED,
  ERASURE_CONFIRM,
  ERASURE_CONFIRMED_DETAIL,
  ERASURE_CONFIRMED_LABEL,
  ERASURE_DESCRIPTION,
  ERASURE_FAILED,
  ERASURE_OWNERS,
  ERASURE_PENDING_LABEL,
  ERASURE_REQUESTED_DETAIL,
  ERASURE_SUBMIT,
  ERASURE_TITLE,
} from "@/lib/ui/copy";
import { confirmErasure, loadErasureStanding, submitErasure } from "./actions";

type Phase =
  | { step: "idle" }
  | { step: "arming" }
  | { step: "confirming"; requestId: string };

/**
 * Borrado de datos personales (Ley 29733). Doble confirmación en UI: primero
 * se abre la solicitud (UC4) y solo ante la confirmación explícita se
 * confirma (UC5, irreversible). El avance por responsable (UC7) se presenta
 * sin tecnicismos.
 */
export function ErasureFlow({
  initial,
}: {
  initial: ErasureStandingAnswer;
}) {
  const [standing, setStanding] =
    useState<ErasureStandingAnswer>(initial);
  const [phase, setPhase] = useState<Phase>({ step: "idle" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    try {
      setStanding(await loadErasureStanding());
    } catch {
      // Se conserva el último estado conocido.
    }
  }

  async function submit() {
    setPending(true);
    setError(null);
    const outcome = await submitErasure();
    setPending(false);
    if (outcome.ok) {
      setPhase({ step: "confirming", requestId: outcome.requestId });
      setNotice(ERASURE_REQUESTED_DETAIL);
      return;
    }
    setError(
      outcome.code === "ALREADY_OPEN" ? ERASURE_ALREADY_OPEN : ERASURE_FAILED,
    );
    if (outcome.code === "ALREADY_OPEN") void refresh();
  }

  async function confirm(requestId: string) {
    setPending(true);
    setError(null);
    const outcome = await confirmErasure(requestId);
    setPending(false);
    if (outcome.ok) {
      setPhase({ step: "idle" });
      setNotice(ERASURE_CONFIRMED_DETAIL);
      await refresh();
      return;
    }
    setError(ERASURE_FAILED);
  }

  const open =
    standing.standing !== "NONE" && standing.standing !== "COMPLETED";

  return (
    <section className="flex w-full flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-card">
      <h2 className="text-base font-semibold text-text-primary">
        {ERASURE_TITLE}
      </h2>
      <p className="text-sm text-text-secondary">{ERASURE_DESCRIPTION}</p>

      {standing.standing === "COMPLETED" ? (
        <p role="status" className="text-sm text-success">
          {ERASURE_COMPLETED}
        </p>
      ) : (
        <>
          {open && (
            <div className="flex flex-col gap-1">
              <p className="text-sm text-text-secondary">
                {ERASURE_PENDING_LABEL}:{" "}
                {standing.pending
                  .map((owner) => ERASURE_OWNERS[owner] ?? owner)
                  .join(", ") || "—"}
              </p>
              <p className="text-sm text-text-secondary">
                {ERASURE_CONFIRMED_LABEL}:{" "}
                {standing.confirmed
                  .map((owner) => ERASURE_OWNERS[owner] ?? owner)
                  .join(", ") || "—"}
              </p>
            </div>
          )}
          {phase.step === "idle" && !open && (
            <Button
              type="button"
              variant="secondary"
              loading={pending}
              onClick={() => setPhase({ step: "arming" })}
            >
              {ERASURE_SUBMIT}
            </Button>
          )}
          {phase.step === "arming" && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="danger"
                loading={pending}
                onClick={() => void submit()}
              >
                {ERASURE_CONFIRM}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPhase({ step: "idle" })}
              >
                {ERASURE_CANCEL}
              </Button>
            </div>
          )}
          {phase.step === "confirming" && (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="danger"
                loading={pending}
                onClick={() => void confirm(phase.requestId)}
              >
                {ERASURE_CONFIRM}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPhase({ step: "idle" })}
              >
                {ERASURE_CANCEL}
              </Button>
            </div>
          )}
        </>
      )}

      {notice && (
        <p role="status" className="text-sm text-success">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
