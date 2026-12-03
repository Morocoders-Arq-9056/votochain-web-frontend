"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { authPort, otpPort } from "@/lib/infrastructure/api/composition";

/**
 * Cambia el contacto (`PATCH /users/:id/email`, UC5) y asegura el código de
 * verificación del correo nuevo. El backend no auto-emite al cambiar (solo
 * al crear la cuenta), así que aquí se emite explícitamente por `by-email`;
 * si la emisión falla, el usuario puede reenviar desde `/verificar-correo`.
 */
export async function changeEmailAddress(email: unknown) {
  const parsed = z.string().email().safeParse(
    typeof email === "string" ? email.trim() : email,
  );
  if (!parsed.success) {
    return { ok: false as const, code: "INVALID_EMAIL" as const };
  }
  const jar = await cookies();
  const userId = jar.get("session")?.value;
  if (!userId) {
    return { ok: false as const, code: "UNAVAILABLE" as const };
  }
  const outcome = await authPort().changeEmail({
    userId,
    email: parsed.data,
  });
  if (!outcome.ok) return outcome;
  jar.set("email", outcome.email, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  try {
    await otpPort().request({ email: outcome.email, purpose: "email" });
    return { ok: true as const, email: outcome.email, codeEnsured: true as const };
  } catch {
    return { ok: true as const, email: outcome.email, codeEnsured: false as const };
  }
}
