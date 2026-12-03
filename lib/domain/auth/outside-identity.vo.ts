import { z } from "zod";

export const OutsideIdentitySchema = z.object({
  provider: z.string().min(1),
});

export type OutsideIdentity = z.infer<typeof OutsideIdentitySchema>;

export const UnlinkOutsideErrorSchema = z.enum(["NOT_LINKED", "UNAVAILABLE"]);

export type UnlinkOutsideErrorCode = z.infer<typeof UnlinkOutsideErrorSchema>;

export type UnlinkOutsideOutcome =
  | { ok: true }
  | { ok: false; code: UnlinkOutsideErrorCode };
