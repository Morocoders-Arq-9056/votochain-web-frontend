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
