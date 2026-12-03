"use server";

import { cookies } from "next/headers";
import { createLoginService } from "@/lib/application/login-user";
import { createActivationStatusService } from "@/lib/application/activation-status";
import { authPort, otpPort } from "@/lib/infrastructure/api/composition";

export async function loginUser(input: {
  email: string;
  password?: string;
  proofKind: "LOCAL" | "OUTSIDE";
}) {
  const service = createLoginService(authPort());
  const outcome = await service.login(input);
  if (outcome.ok) {
    const jar = await cookies();
    jar.set("session", outcome.userId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    jar.set("personId", outcome.personId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    jar.set("email", input.email, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }
  return outcome;
}

export async function recoverAccess(email: string) {
  return authPort().requestPasswordRecovery(email);
}

/**
 * Cierra la sesión en el backend (`POST /auth/sign-out`, UC3) y borra las
 * cookies locales. El cierre remoto es best-effort: aunque falle, las
 * cookies se eliminan para no dejar una sesión local huérfana.
 */
export async function signOut() {
  const jar = await cookies();
  const email = jar.get("email")?.value ?? "";
  await authPort().signOut(email);
  jar.delete("session");
  jar.delete("personId");
  jar.delete("email");
}

/**
 * Tras un `sign-in` rechazado con `401`: distingue clave errónea (cuenta
 * verificada o estado ilegible) de cuenta pendiente de activación y de
 * correo sin cuenta. Nunca revela el estado en claro al cliente más allá
 * de la resolución necesaria para guiar (verificar o registrar).
 */
export async function checkUnverifiedLogin(email: string) {
  return createActivationStatusService(otpPort()).resolveAfterFailedLogin(
    email,
  );
}
