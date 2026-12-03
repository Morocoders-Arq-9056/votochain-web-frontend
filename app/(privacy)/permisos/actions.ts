"use server";

import { cookies } from "next/headers";
import { createConsentService } from "@/lib/application/consent";
import { consentPort, erasurePort } from "@/lib/infrastructure/api/composition";
import type { ConsentScope } from "@/lib/domain/consent/consent.vo";

async function personId(): Promise<string> {
  return (await cookies()).get("personId")?.value ?? "";
}

/**
 * Server actions for P29 permission switches. Inbound adapters: they wire
 * the consent application service to the concrete port.
 */
export async function loadConsentStates() {
  const id = await personId();
  const service = createConsentService(consentPort());
  const [email, biometric] = await Promise.all([
    service.state({ personId: id, scope: "EMAIL_NOTIFICATIONS" }),
    service.state({ personId: id, scope: "BIOMETRIC_PROCESSING" }),
  ]);
  return { email, biometric };
}

export async function setConsent(scope: ConsentScope, granted: boolean) {
  const id = await personId();
  const service = createConsentService(consentPort());
  if (granted) {
    return service.grant({ personId: id, scope, policyVersion: "v1" });
  }
  return service.revoke({ personId: id, scope });
}

/**
 * Borrado de datos (Ley 29733, UC4–UC5 + UC7). `submit` abre la solicitud,
 * `confirm` la confirma (doble confirmación en UI, irreversible) y `standing`
 * presenta el avance por responsable.
 */
export async function loadErasureStanding() {
  return erasurePort().standing(await personId());
}

export async function submitErasure() {
  return erasurePort().submit(await personId());
}

export async function confirmErasure(requestId: string) {
  return erasurePort().confirm(requestId);
}
