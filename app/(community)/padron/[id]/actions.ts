"use server";

import { z } from "zod";
import { createMembershipService } from "@/lib/application/membership";
import { membershipPort } from "@/lib/infrastructure/api/composition";

const TransitionSchema = z.object({
  membershipId: z.string().min(1),
  kind: z.enum([
    "activate",
    "clearDelinquency",
    "reinstate",
    "assignUnit",
    "assignRole",
    "markDelinquent",
    "suspend",
    "terminate",
  ]),
  reason: z.string().min(1).optional(),
  unitCode: z.string().min(1).optional(),
  role: z.enum(["PRESIDENT", "BOARD_MEMBER", "OWNER"]).optional(),
});

/**
 * Ejecuta una transición o asignación de la membresía (UC1–UC9). El agregado
 * del backend juzga la transición; aquí solo se valida la forma. Tras un
 * éxito el cliente revalida con `router.refresh()`.
 */
export async function transitionMembership(input: unknown) {
  const parsed = TransitionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  const { membershipId, kind, reason, unitCode, role } = parsed.data;
  if (
    (kind === "markDelinquent" || kind === "suspend" || kind === "terminate") &&
    !reason
  ) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  if (kind === "assignUnit" && !unitCode) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  if (kind === "assignRole" && !role) {
    return { ok: false as const, code: "UNEXPECTED" as const };
  }
  const service = createMembershipService(membershipPort());
  switch (kind) {
    case "activate":
      return service.transition(membershipId, { kind: "activate" });
    case "clearDelinquency":
      return service.transition(membershipId, { kind: "clearDelinquency" });
    case "reinstate":
      return service.transition(membershipId, { kind: "reinstate" });
    case "assignUnit":
      return service.transition(membershipId, {
        kind: "assignUnit",
        unitCode: unitCode as string,
      });
    case "assignRole":
      return service.transition(membershipId, {
        kind: "assignRole",
        role: role as "PRESIDENT" | "BOARD_MEMBER" | "OWNER",
      });
    case "markDelinquent":
      return service.transition(membershipId, {
        kind: "markDelinquent",
        reason: reason as string,
      });
    case "suspend":
      return service.transition(membershipId, {
        kind: "suspend",
        reason: reason as string,
      });
    case "terminate":
      return service.transition(membershipId, {
        kind: "terminate",
        reason: reason as string,
      });
  }
}
