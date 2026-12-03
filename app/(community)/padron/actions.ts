"use server";

import { createMembershipService } from "@/lib/application/membership";
import { membershipPort } from "@/lib/infrastructure/api/composition";
import { RegisterMembershipSchema } from "@/lib/domain/membership/membership.vo";

/**
 * Registra el par (persona, comunidad) (UC1). La comunidad viaja desde la
 * ruta (`?community=`); el agregado valida duplicados y comunidad cerrada.
 */
export async function registerMembership(input: unknown) {
  const parsed = RegisterMembershipSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  return createMembershipService(membershipPort()).register(parsed.data);
}
