import type { LoginErrorCode } from "@/lib/domain/auth/login.vo";
import type { RegisterErrorCode } from "@/lib/domain/auth/register.vo";
import type { OtpVerifyErrorCode } from "@/lib/domain/otp/otp.vo";
import type { DocumentVerdict } from "@/lib/domain/identity/document.vo";

export function toRegisterErrorCode(
  status: number,
  backendMessage: string,
): RegisterErrorCode {
  if (status === 0) return "NETWORK_UNREACHABLE";
  if (status === 409) {
    if (/address already held|already registered/i.test(backendMessage))
      return "DUPLICATE";
    return "DUPLICATE";
  }
  // Compat front-only: el back nunca emite TermsRequired, el consent
  // se valida en dominio antes de llamar a la red.
  if (status === 422 && /TermsRequired/i.test(backendMessage))
    return "TERMS_REQUIRED";
  if (
    (status === 400 || status === 422) &&
    /secret must be 10\.\.16|secret must mix|secret must not start|password|secret/i.test(
      backendMessage,
    )
  )
    return "INVALID_PASSWORD";
  if (status === 400 || status === 422) return "INVALID_EMAIL";
  return "UNAVAILABLE";
}

export function toLoginErrorCode(
  status: number,
  backendMessage: string,
): LoginErrorCode {
  if (status === 0) return "NETWORK_UNREACHABLE";
  // Clave correcta pero cuenta sin activar (backend 403 dedicado).
  if (status === 403 && /not active/i.test(backendMessage)) return "NOT_ACTIVE";
  // El back colapsa todo rechazo LOCAL a 401 "invalid credentials"
  // para no revelar si el correo existe.
  if (status === 401 || status === 404) return "INVALID_CREDENTIALS";
  if (status === 409 && /proof not held/i.test(backendMessage))
    return "OUTSIDE_NOT_LINKED";
  if (
    status === 409 &&
    /access suspended|suspended|not active/i.test(backendMessage)
  )
    return "SUSPENDED";
  if (status === 423 && /suspend/i.test(backendMessage)) return "SUSPENDED";
  // Compat: el back actual no emite 423 ni PreviousSession, se conservan
  // para no romper el contrato si reaparecen (rate-limit / sesiones).
  if (status === 423) return "LOCKED";
  if (status === 409 && /PreviousSession/i.test(backendMessage))
    return "PREVIOUS_SESSION";
  return "UNAVAILABLE";
}

export function toOtpVerifyErrorCode(
  status: number,
  backendMessage: string,
): OtpVerifyErrorCode {
  if (status === 410) return "EXPIRED";
  if (status === 423) return "LOCKED";
  if (status === 409 && backendMessage === "challenge already answered")
    return "INVALIDATED";
  // 409 con intentos restantes: código erróneo pero el desafío sigue OPEN.
  if (status === 409) return "MISMATCH";
  if (status === 422) return "MISMATCH";
  return "UNAVAILABLE";
}

export function toDocumentVerdict(status: string): DocumentVerdict {
  switch (status.toUpperCase()) {
    case "MATCH":
      return "MATCH";
    case "UNDER_REVIEW":
      return "UNDER_REVIEW";
    case "MISMATCH":
      return "MISMATCH";
    case "EXPIRED_DOCUMENT":
      return "EXPIRED_DOCUMENT";
    case "UNREADABLE_BLURRY":
      return "UNREADABLE_BLURRY";
    case "UNREADABLE_GLARE":
      return "UNREADABLE_GLARE";
    case "UNREADABLE_CROPPED":
      return "UNREADABLE_CROPPED";
    case "UNREADABLE_WRONG_TYPE":
      return "UNREADABLE_WRONG_TYPE";
    default:
      return "UNDER_REVIEW";
  }
}
