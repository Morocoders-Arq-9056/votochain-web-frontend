import { z } from "zod";

export const CommunityStandingSchema = z.enum([
  "REGISTERED",
  "ACTIVE",
  "SUSPENDED",
  "ARCHIVED",
]);

export type CommunityStanding = z.infer<typeof CommunityStandingSchema>;

export function acceptsMembers(standing: CommunityStanding): boolean {
  return CommunityStandingSchema.parse(standing) === "ACTIVE";
}

/**
 * Respuesta a la pregunta de estado (UC10, `GET /communities/:id/standing`):
 * estado más aceptación. Sin hechos, nunca promesa futura.
 */
export const CommunityStandingAnswerSchema = z.object({
  standing: CommunityStandingSchema,
  acceptsMembers: z.boolean(),
  acceptsProposals: z.boolean(),
});

export type CommunityStandingAnswer = z.infer<
  typeof CommunityStandingAnswerSchema
>;

/**
 * Resumen de comunidad para selectores (UC10). Solo identidad y estado:
 * el detalle vive en el backend.
 */
export const CommunitySummarySchema = z.object({
  communityId: z.string().min(1),
  standing: CommunityStandingSchema,
});

export type CommunitySummary = z.infer<typeof CommunitySummarySchema>;
