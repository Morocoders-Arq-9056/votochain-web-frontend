import { z } from "zod";

/**
 * Estado de la solicitud de borrado (Ley 29733, UC4–UC6): `NONE` = sin
 * solicitud (el backend responde ceros), luego `REQUESTED → CONFIRMED →
 * COORDINATED → AWAITING_CONFIRMATIONS → COMPLETED`.
 */
export const ErasureStandingSchema = z.enum([
  "NONE",
  "REQUESTED",
  "CONFIRMED",
  "COORDINATED",
  "AWAITING_CONFIRMATIONS",
  "COMPLETED",
]);

export type ErasureStanding = z.infer<typeof ErasureStandingSchema>;

export const ErasureStandingAnswerSchema = z.object({
  standing: ErasureStandingSchema,
  pending: z.array(z.string()),
  confirmed: z.array(z.string()),
});

export type ErasureStandingAnswer = z.infer<typeof ErasureStandingAnswerSchema>;

export const ErasureErrorSchema = z.enum([
  "ALREADY_OPEN",
  "NOT_FOUND",
  "UNAVAILABLE",
  "UNEXPECTED",
]);

export type ErasureErrorCode = z.infer<typeof ErasureErrorSchema>;

export type ErasureSubmitOutcome =
  | { ok: true; requestId: string }
  | { ok: false; code: ErasureErrorCode };

export type ErasureConfirmOutcome =
  | { ok: true }
  | { ok: false; code: ErasureErrorCode };
