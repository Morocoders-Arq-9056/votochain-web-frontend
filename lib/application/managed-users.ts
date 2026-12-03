import type { ManagedUsersPort } from "@/lib/domain/membership/ports";
import type {
  ManagedUserList,
  MembershipAction,
} from "@/lib/domain/membership/managed-user.vo";

/**
 * IAM-admin projection service (P5 user table). Thin orchestration over
 * the port; the admin judgment lives in the backend aggregate.
 */
export function createManagedUsersService(port: ManagedUsersPort) {
  return {
    list(input: { query: string; role: string; standing: string }) {
      return port.list(input.query, input.role, input.standing);
    },
    applyAction(
      userId: string,
      action: MembershipAction,
    ): Promise<{ ok: boolean }> {
      return port.applyAction(userId, action);
    },
  };
}

export type ManagedUsersService = ReturnType<typeof createManagedUsersService>;
export type { ManagedUserList };
