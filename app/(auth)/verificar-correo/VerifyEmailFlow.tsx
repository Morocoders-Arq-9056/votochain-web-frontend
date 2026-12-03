"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { OtpVerifyForm } from "@/components/organisms/OtpVerifyForm";
import { requestEmailCode, verifyEmailCode } from "./actions";
import {
  OTP_AUTO_SENT_HINT,
  OTP_BACK_TO_LOGIN,
  OTP_CONFIRMED_TITLE,
  OTP_DESCRIPTION,
  OTP_EMAIL_CHANGED,
  OTP_EXPIRED,
  OTP_FAILED,
  OTP_INVALIDATED,
  OTP_LOCKED,
  OTP_PENDING_LOGIN,
  OTP_REENVIADO_LOGIN,
  OTP_RESEND_FAILED,
  OTP_RESENT,
  OTP_TITLE,
  OTP_UNAVAILABLE,
  OTP_VERIFIED_GO_LOGIN,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

const ERROR_COPY: Record<string, string> = {
  MISMATCH: OTP_FAILED,
  EXPIRED: OTP_EXPIRED,
  INVALIDATED: OTP_INVALIDATED,
  LOCKED: OTP_LOCKED,
  UNAVAILABLE: OTP_UNAVAILABLE,
};

const RESEND_COOLDOWN_SECONDS = 30;

/**
 * Activación de cuenta post-registro. El backend auto-envía el código al
 * crear la cuenta, por eso no se emite al montar (evita invalidar con
 * `SUPERSEDED` el código que el usuario ya recibió). Solo verifica y
 * reenvía a demanda.
 */
export function VerifyEmailFlow({
  email,
  motivo,
}: {
  email?: string;
  motivo?: "pendiente" | "reenviado" | "cambiado";
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    motivo === "reenviado"
      ? OTP_REENVIADO_LOGIN
      : motivo === "cambiado"
        ? OTP_EMAIL_CHANGED
        : motivo === "pendiente"
          ? OTP_PENDING_LOGIN
          : null,
  );
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  function startCooldown() {
    setCooldown(RESEND_COOLDOWN_SECONDS);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setCooldown((left) => {
        if (left <= 1) {
          if (timer.current) clearInterval(timer.current);
          return 0;
        }
        return left - 1;
      });
    }, 1000);
  }

  return (
    <AuthTemplate
      minHeightClass="lg:min-h-[522px]"
      title={OTP_TITLE}
      description={`${OTP_DESCRIPTION} ${OTP_AUTO_SENT_HINT}`}
    >
      {notice && (
        <p role="status" className="mb-3 text-sm text-success">
          {notice}
        </p>
      )}
      <OtpVerifyForm
        badgeLabel="Correo pendiente"
        serverError={error}
        verifying={verifying}
        resending={resending || cooldown > 0}
        onResend={async () => {
          if (resending || cooldown > 0) return;
          setResending(true);
          setError(null);
          try {
            await requestEmailCode(email);
            setNotice(OTP_RESENT);
            startCooldown();
          } catch {
            setError(OTP_RESEND_FAILED);
          } finally {
            setResending(false);
          }
        }}
        onVerify={async (code) => {
          setVerifying(true);
          setError(null);
          const outcome = await verifyEmailCode(code, email);
          setVerifying(false);
          if (outcome.ok) {
            setNotice(`${OTP_CONFIRMED_TITLE}. ${OTP_VERIFIED_GO_LOGIN}`);
            setTimeout(
              () =>
                router.push(
                  motivo === "cambiado"
                    ? routes.cuenta()
                    : routes.login({ verificado: true }),
                ),
              900,
            );
          } else {
            setError(ERROR_COPY[outcome.code] ?? OTP_FAILED);
          }
        }}
      />
      {cooldown > 0 && (
        <p role="status" className="mt-2 text-sm text-text-secondary">
          Puede pedir otro código en {cooldown} s.
        </p>
      )}
      {(motivo === "pendiente" || motivo === "reenviado") && (
        <p className="mt-2 text-sm text-text-secondary">
          <button
            type="button"
            className="underline"
            onClick={() => router.push(routes.login())}
          >
            {OTP_BACK_TO_LOGIN}
          </button>
        </p>
      )}
    </AuthTemplate>
  );
}
