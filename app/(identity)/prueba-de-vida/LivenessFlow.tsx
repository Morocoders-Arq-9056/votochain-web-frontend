"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { AccessContext } from "@/components/molecules/AccessContext";
import { LivenessPanel } from "@/components/organisms/LivenessPanel";
import { SelfieCapture } from "@/components/molecules/SelfieCapture";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { getCaptureTray, setSelfiePreview } from "@/lib/ui/capture-tray";
import { confirmLivenessAttempt, startLivenessAttempt } from "./actions";
import { identityNav } from "@/components/organisms/identityNav";
import {
  LIVENESS_CONFIRM_SUMMARY,
  LIVENESS_CONTINUE,
  LIVENESS_DESCRIPTION,
  LIVENESS_DNI_LABEL,
  LIVENESS_LOOK,
  LIVENESS_BACK_TO_DOCUMENT,
  LIVENESS_NOT_VERIFIED,
  LIVENESS_NO_DNI,
  LIVENESS_SELFIE_LABEL,
  LIVENESS_SUMMARY_DETAIL,
  LIVENESS_SUMMARY_TITLE,
  LIVENESS_TITLE,
  LIVENESS_VERIFIED,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

type Step = "start" | "capture" | "summary";

export function LivenessFlow({ proposal }: { proposal?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("start");
  const [selfie, setSelfie] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function confirm() {
    if (!attemptId) {
      setError(LIVENESS_NOT_VERIFIED);
      return;
    }
    setConfirming(true);
    setError(null);
    try {
      const outcome = await confirmLivenessAttempt(attemptId);
      if (outcome.status === "VERIFIED") {
        setStep("summary");
      } else {
        setError(LIVENESS_NOT_VERIFIED);
      }
    } catch {
      setError(LIVENESS_NOT_VERIFIED);
    } finally {
      setConfirming(false);
    }
  }

  function finish() {
    router.push(routes.miVerificacion({ fresh: "1", proposal }));
  }

  const dni = getCaptureTray().dniUrl;

  return (
    <IdentityTemplate
      title={step === "summary" ? LIVENESS_SUMMARY_TITLE : LIVENESS_TITLE}
      description={step === "summary" ? LIVENESS_SUMMARY_DETAIL : LIVENESS_DESCRIPTION}
      nav={identityNav("identity")}
    >
      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[minmax(0,600px)_minmax(0,560px)] lg:gap-[var(--spacing-auth-gap)]">
        <div className="hidden lg:block">
          <AccessContext />
        </div>
        <div className="flex flex-col gap-4">
          {step === "start" && (
            <LivenessPanel
              statusLabel="Prueba en curso"
              stepLabel={LIVENESS_LOOK}
              guide={LIVENESS_LOOK}
              serverError={error}
              onStart={async () => {
                setError(null);
                try {
                  const started = await startLivenessAttempt();
                  setAttemptId(started.attemptId);
                  setStep("capture");
                } catch {
                  setError(LIVENESS_NOT_VERIFIED);
                }
              }}
              onConfirm={() => {}}
            />
          )}
          {step === "capture" && (
            <div className="flex w-full flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
              <Badge tone="neutral">Prueba en curso</Badge>
              <p className="text-sm text-text-primary">{LIVENESS_LOOK}</p>
              <SelfieCapture
                serverError={error}
                onCapture={(url) => {
                  setSelfiePreview(url || null);
                  setSelfie(url || null);
                }}
              />
              <Button
                type="button"
                disabled={!selfie || confirming}
                loading={confirming}
                onClick={() => void confirm()}
              >
                {LIVENESS_CONTINUE}
              </Button>
            </div>
          )}
          {step === "summary" && (
            <div className="flex w-full flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
              <Badge tone="success">{LIVENESS_VERIFIED}</Badge>
              <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                <figure className="flex flex-col gap-1">
                  <figcaption className="text-xs font-semibold text-text-secondary">
                    {LIVENESS_DNI_LABEL}
                  </figcaption>
                  {dni ? (
                    <span className="relative block aspect-square w-full overflow-hidden rounded-card border border-border">
                      <Image
                        src={dni}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <>
                      <p role="note" className="text-sm text-text-secondary">
                        {LIVENESS_NO_DNI}
                      </p>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          router.push(routes.documento(proposal ? { proposal } : undefined))
                        }
                      >
                        {LIVENESS_BACK_TO_DOCUMENT}
                      </Button>
                    </>
                  )}
                </figure>
                <figure className="flex flex-col gap-1">
                  <figcaption className="text-xs font-semibold text-text-secondary">
                    {LIVENESS_SELFIE_LABEL}
                  </figcaption>
                  {selfie ? (
                    <span className="relative block aspect-square w-full overflow-hidden rounded-card border border-border">
                      <Image
                        src={selfie}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <p className="text-sm text-text-secondary">—</p>
                  )}
                </figure>
              </div>
              <Button type="button" onClick={finish}>
                {LIVENESS_CONFIRM_SUMMARY}
              </Button>
            </div>
          )}
        </div>
      </div>
    </IdentityTemplate>
  );
}
