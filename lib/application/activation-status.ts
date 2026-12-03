import { z } from "zod";
import type { ActivationState, OtpPort } from "@/lib/domain/otp/ports";

const EmailSchema = z.string().email();

export type UnverifiedLoginResolution =
  | { kind: "VERIFIED" }
  | { kind: "UNKNOWN" }
  | { kind: "UNAVAILABLE" }
  | { kind: "PENDING"; codeEnsured: boolean };

/**
 * Resuelve un `sign-in` fallido con `401 invalid credentials`: el backend
 * colapsa la cuenta `REGISTERED` sin activar con la clave errónea, así que
 * se consulta el estado de activación por el historial pre-login de
 * challenges (`email-verification`). Solo emite un código nuevo cuando no
 * hay un `OPEN` vigente (reenviar invalidaría con `SUPERSEDED` el código que
 * el usuario quizá ya recibió).
 */
export function createActivationStatusService(port: OtpPort) {
  return {
    async resolveAfterFailedLogin(
      email: unknown,
    ): Promise<UnverifiedLoginResolution> {
      const parsed = EmailSchema.safeParse(email);
      if (!parsed.success) return { kind: "UNKNOWN" };
      let state: ActivationState;
      try {
        state = await port.activationState({ email: parsed.data });
      } catch {
        return { kind: "UNAVAILABLE" };
      }
      if (state.state === "VERIFIED") return { kind: "VERIFIED" };
      if (state.state === "UNKNOWN") return { kind: "UNKNOWN" };
      if (state.hasOpenChallenge)
        return { kind: "PENDING", codeEnsured: false };
      try {
        await port.request({ email: parsed.data, purpose: "email" });
        return { kind: "PENDING", codeEnsured: true };
      } catch {
        return { kind: "PENDING", codeEnsured: false };
      }
    },
  };
}
