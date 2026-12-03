"use server";

import { cookies } from "next/headers";
import { createRegisterService } from "@/lib/application/register-user";
import { createConsentService } from "@/lib/application/consent";
import { authPort, consentPort } from "@/lib/infrastructure/api/composition";

export async function registerUser(input: {
  email: string;
  password: string;
  consent: boolean;
}) {
  const service = createRegisterService(authPort());
  const outcome = await service.register({
    email: input.email,
    password: input.password,
    acceptedPolicyVersion: input.consent ? "v1" : "",
  });
  if (outcome.ok) {
    const jar = await cookies();
    jar.set("personId", outcome.personId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    // Persists the email-channel consent (P29). Best effort: registration
    // already succeeded, so a grant failure must not roll it back.
    await createConsentService(consentPort())
      .grant({
        personId: outcome.personId,
        scope: "EMAIL_NOTIFICATIONS",
        policyVersion: "v1",
      })
      .catch(() => ({ ok: false as const, code: "UNAVAILABLE" as const }));
  }
  return outcome;
}
