"use server";

import { createManagedUsersService } from "@/lib/application/managed-users";
import { managedUsersPort } from "@/lib/infrastructure/api/composition";
import type { MembershipAction } from "@/lib/domain/membership/managed-user.vo";

/**
 * Server actions para `/usuarios`. Toda lectura/mutación del mock pasa por
 * la memoria del servidor: una única fuente visible desde el resto de
 * pantallas (roles de `/cuenta`, fichas `?user=`).
 */
export async function listManagedUsers(input: {
  query: string;
  role: string;
  standing: string;
}) {
  const service = createManagedUsersService(managedUsersPort());
  try {
    return { ok: true as const, page: await service.list(input) };
  } catch {
    return { ok: false as const };
  }
}

export async function applyManagedUserAction(input: {
  userId: string;
  action: MembershipAction;
}) {
  const service = createManagedUsersService(managedUsersPort());
  try {
    const outcome = await service.applyAction(input.userId, input.action);
    return outcome.ok ? { ok: true as const } : { ok: false as const };
  } catch {
    return { ok: false as const };
  }
}
