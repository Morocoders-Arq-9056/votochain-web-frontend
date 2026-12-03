import { z } from "zod";

/**
 * Consent BC records (Law 29733 finalidades). One record per scope,
 * never blanket. Scopes use the backend's closed set verbatim:
 * BIOMETRIC_PROCESSING (biometría) and EMAIL_NOTIFICATIONS (avisos).
 */
export const ConsentScopeSchema = z.enum([
  "BIOMETRIC_PROCESSING",
  "EMAIL_NOTIFICATIONS",
]);

export type ConsentScope = z.infer<typeof ConsentScopeSchema>;

export const ConsentStateSchema = z.object({
  granted: z.boolean(),
  // Empty after revoke: the standing, not the version, carries the meaning.
  policyVersion: z.string(),
  since: z.string().nullable(),
  standing: z.enum(["GRANTED", "REVOKED"]),
});

export type ConsentState = z.infer<typeof ConsentStateSchema>;

export const GrantConsentSchema = z.object({
  personId: z.string().min(1),
  scope: ConsentScopeSchema,
  policyVersion: z.string().min(1),
});

export type GrantConsent = z.infer<typeof GrantConsentSchema>;

export type ConsentErrorCode = "UNAVAILABLE" | "UNEXPECTED";
