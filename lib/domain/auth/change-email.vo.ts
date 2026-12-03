import { z } from "zod";

export const ChangeEmailSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email(),
});

export type ChangeEmailCommand = z.infer<typeof ChangeEmailSchema>;

export const ChangeEmailErrorSchema = z.enum([
  "INVALID_EMAIL",
  "DUPLICATE",
  "UNAVAILABLE",
]);

export type ChangeEmailErrorCode = z.infer<typeof ChangeEmailErrorSchema>;

export type ChangeEmailOutcome =
  | { ok: true; email: string }
  | { ok: false; code: ChangeEmailErrorCode };
