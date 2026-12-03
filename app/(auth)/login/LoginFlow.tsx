"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { LoginForm } from "@/components/organisms/LoginForm";
import {
  LOGIN_CHECKING_STATUS,
  LOGIN_CONFIRMED,
  LOGIN_CREATE_ACCOUNT_CTA,
  LOGIN_DESCRIPTION,
  LOGIN_FAILED,
  LOGIN_LOCKED,
  LOGIN_NETWORK_UNREACHABLE,
  LOGIN_NO_ACCOUNT,
  LOGIN_OUTSIDE_NOT_LINKED,
  LOGIN_PREVIOUS_SESSION,
  LOGIN_RECOVERY_FAILED,
  LOGIN_SUSPENDED,
  LOGIN_TITLE,
  LOGIN_UNVERIFIED_HINT,
  LOGIN_VERIFY_LINK,
  LOGIN_WRONG_PASSWORD,
  OTP_VERIFIED_GO_LOGIN,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { checkUnverifiedLogin, loginUser, recoverAccess } from "./actions";

const ERROR_COPY: Record<string, string> = {
  INVALID_CREDENTIALS: LOGIN_FAILED,
  NOT_ACTIVE: LOGIN_FAILED,
  LOCKED: LOGIN_LOCKED,
  SUSPENDED: LOGIN_SUSPENDED,
  PREVIOUS_SESSION: LOGIN_PREVIOUS_SESSION,
  OUTSIDE_NOT_LINKED: LOGIN_OUTSIDE_NOT_LINKED,
  NETWORK_UNREACHABLE: LOGIN_NETWORK_UNREACHABLE,
  UNAVAILABLE: LOGIN_FAILED,
};

export function LoginFlow({ verified }: { verified?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    verified ? OTP_VERIFIED_GO_LOGIN : null,
  );
  const [activation, setActivation] = useState<{
    email: string;
    motivo: "pendiente" | "reenviado";
  } | null>(null);
  const [noAccountEmail, setNoAccountEmail] = useState<string | null>(null);
  const [unverifiableEmail, setUnverifiableEmail] = useState<string | null>(null);

  function resetHints() {
    setError(null);
    setActivation(null);
    setNoAccountEmail(null);
    setUnverifiableEmail(null);
  }

  async function submit(
    email: string,
    password: string | undefined,
    proofKind: "LOCAL" | "OUTSIDE",
  ) {
    setPending(true);
    resetHints();
    const outcome = await loginUser({ email, password, proofKind });
    if (outcome.ok) {
      setPending(false);
      setNotice(LOGIN_CONFIRMED);
      router.push(routes.cuenta());
      return;
    }
    if (
      outcome.code !== "INVALID_CREDENTIALS" &&
      outcome.code !== "NOT_ACTIVE"
    ) {
      setPending(false);
      setError(ERROR_COPY[outcome.code]);
      return;
    }
    // 401 (clave errónea o cuenta sin distinguir) y 403 (clave correcta,
    // cuenta sin activar) se resuelven por historial pre-login. Nunca se
    // redirige solo: el usuario decide con el banner.
    setChecking(true);
    const resolution = await checkUnverifiedLogin(email);
    setChecking(false);
    setPending(false);
    if (resolution.kind === "UNKNOWN") {
      setNoAccountEmail(email);
      setError(LOGIN_NO_ACCOUNT);
      return;
    }
    if (resolution.kind === "UNAVAILABLE") {
      setUnverifiableEmail(email);
      setError(ERROR_COPY[outcome.code]);
      return;
    }
    if (outcome.code === "NOT_ACTIVE" && resolution.kind === "PENDING") {
      // Clave correcta, cuenta sin activar: el backend ya lo confirmó (403).
      setActivation({
        email,
        motivo: resolution.codeEnsured ? "reenviado" : "pendiente",
      });
      return;
    }
    if (outcome.code === "INVALID_CREDENTIALS") {
      // Con 403 dedicado en el backend, un 401 + PENDING/VERIFIED solo puede
      // ser clave errónea (la clave correcta sin activar responde 403).
      setError(LOGIN_WRONG_PASSWORD);
      return;
    }
    setError(ERROR_COPY[outcome.code]);
  }

  return (
    <AuthTemplate minHeightClass="lg:min-h-[560px]" title={LOGIN_TITLE} description={LOGIN_DESCRIPTION}>
      {notice && (
        <p role="status" className="mb-3 text-sm text-success">
          {notice}
        </p>
      )}
      {checking && (
        <p role="status" className="mb-3 text-sm text-text-secondary">
          {LOGIN_CHECKING_STATUS}
        </p>
      )}
      <LoginForm
        pending={pending || checking}
        serverError={error}
        onSubmit={(input) => submit(input.email, input.password, "LOCAL")}
        onGoogle={(email) => submit(email, undefined, "OUTSIDE")}
        onRegister={() => router.push(routes.registro())}
        onRecover={async (email) => {
          const outcome = await recoverAccess(email);
          if (outcome.ok) {
            router.push(routes.ingresarCodigo({ purpose: "recovery", email }));
          } else {
            setError(LOGIN_RECOVERY_FAILED);
          }
        }}
      />
      {activation && (
        <p className="mt-3 text-sm text-text-secondary">
          {LOGIN_UNVERIFIED_HINT}{" "}
          <button
            type="button"
            className="underline"
            onClick={() =>
              router.push(
                routes.verificarCorreo({
                  email: activation.email,
                  motivo: activation.motivo,
                }),
              )
            }
          >
            {LOGIN_VERIFY_LINK}
          </button>
        </p>
      )}
      {noAccountEmail && (
        <p className="mt-3 text-sm text-text-secondary">
          <button
            type="button"
            className="underline"
            onClick={() => router.push(routes.registro())}
          >
            {LOGIN_CREATE_ACCOUNT_CTA}
          </button>
        </p>
      )}
      {unverifiableEmail && !noAccountEmail && !activation && (
        <p className="mt-3 text-sm text-text-secondary">
          {LOGIN_UNVERIFIED_HINT}{" "}
          <button
            type="button"
            className="underline"
            onClick={() =>
              router.push(routes.verificarCorreo({ email: unverifiableEmail }))
            }
          >
            {LOGIN_VERIFY_LINK}
          </button>
        </p>
      )}
    </AuthTemplate>
  );
}
