"use server";

import { cookies } from "next/headers";
import { createOtpService } from "@/lib/application/otp-challenge";
import { otpPort } from "@/lib/infrastructure/api/composition";

async function personId(): Promise<string> {
  return (await cookies()).get("personId")?.value ?? "";
}

/**
 * Activación post-registro (backend auto-envía el código al crear la
 * cuenta vía `UserSignedUp` → `requestEmailVerification`, fire-and-forget).
 * Por eso aquí no se emite al montar: solo se verifica y, a demanda del
 * usuario, se reenvía (reenviar invalida el anterior con `SUPERSEDED`).
 * Sin cookie `personId` se usa el `email` propagado en la URL (`by-email`).
 */
export async function requestEmailCode(email?: string) {
  const id = await personId();
  return createOtpService(otpPort()).request(
    id
      ? { personId: id, purpose: "email" }
      : { email: email ?? "", purpose: "email" },
  );
}

export async function verifyEmailCode(code: string, email?: string) {
  const id = await personId();
  return createOtpService(otpPort()).verify(
    id
      ? { personId: id, purpose: "email", code }
      : { email: email ?? "", purpose: "email", code },
  );
}
