"use server";

import { cookies } from "next/headers";
import { createLivenessService } from "@/lib/application/verify-liveness";
import { createConsentService } from "@/lib/application/consent";
import { consentPort, identityPort } from "@/lib/infrastructure/api/composition";

async function personId(): Promise<string> {
  return (await cookies()).get("personId")?.value ?? "";
}

export async function enrollBiometricReference() {
  const id = await personId();
  // Records biometric-processing consent (P29, Law 29733) before touching
  // biometrics. Without a granted scope the enrollment must not proceed.
  const grant = await createConsentService(consentPort()).grant({
    personId: id,
    scope: "BIOMETRIC_PROCESSING",
    policyVersion: "v1",
  });
  if (!grant.ok) return { status: "NOT_VERIFIED" as const };
  return createLivenessService(identityPort()).enroll(id);
}
