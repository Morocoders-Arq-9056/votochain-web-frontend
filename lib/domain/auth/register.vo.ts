import { z } from "zod";

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(10)
    .max(16)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .refine((v) => !/^\s|\s$/.test(v), {
      message: "secret must not start/end with space",
    }),
  acceptedPolicyVersion: z.string().min(1),
});

export type RegisterCommand = z.infer<typeof RegisterSchema>;

export const RegisterErrorSchema = z.enum([
  "INVALID_EMAIL",
  "INVALID_PASSWORD",
  "DUPLICATE",
  "TERMS_REQUIRED",
  "NETWORK_UNREACHABLE",
  "UNAVAILABLE",
]);

export type RegisterErrorCode = z.infer<typeof RegisterErrorSchema>;

export type RegisterOutcome =
  | { ok: true; email: string; personId: string }
  | { ok: false; code: RegisterErrorCode };
