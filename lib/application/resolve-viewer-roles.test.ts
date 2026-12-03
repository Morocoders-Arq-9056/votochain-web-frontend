import { describe, expect, it } from "vitest";
import { createViewerRolesService } from "./resolve-viewer-roles";
import type {
  ManagedUsersPort,
  MembershipPort,
} from "@/lib/domain/membership/ports";

function membership(overrides: Record<string, unknown> = {}) {
  return {
    membershipId: "mem-1",
    personId: "per-1",
    communityId: "com-01",
    status: "ACTIVE",
    role: "OWNER",
    unitCode: "A-101",
    lastVerdict: "MATCH",
    ...overrides,
  };
}

function ports(overrides: {
  memberships?: unknown[] | Error;
  admins?: unknown[] | Error;
}): { membership: MembershipPort; managedUsers: ManagedUsersPort } {
  return {
    membership: {
      membershipsByPerson: () => {
        if (overrides.memberships instanceof Error)
          return Promise.reject(overrides.memberships);
        return Promise.resolve((overrides.memberships ?? []) as never);
      },
    } as unknown as MembershipPort,
    managedUsers: {
      list: () => {
        if (overrides.admins instanceof Error)
          return Promise.reject(overrides.admins);
        return Promise.resolve({
          total: (overrides.admins ?? []).length,
          items: (overrides.admins ?? []) as never,
        });
      },
    } as unknown as ManagedUsersPort,
  };
}

describe("resolve-viewer-roles", () => {
  it("directivo ACTIVE ve padrón y puede votar", async () => {
    const service = createViewerRolesService(
      ports({ memberships: [membership()] }),
    );
    const roles = await service.resolve({
      personId: "per-1",
      email: "duena@example.pe",
    });
    expect(roles.isCommunityLead).toBe(true);
    expect(roles.canVote).toBe(true);
    expect(roles.primaryCommunityId).toBe("com-01");
    expect(roles.isSystemAdmin).toBe(false);
  });

  it("detecta admin IAM por email exacto", async () => {
    const service = createViewerRolesService(
      ports({
        admins: [
          { id: "u-02", name: "Admin", email: "admin@example.pe", role: "ADMIN", standing: "ACTIVE" },
        ],
      }),
    );
    const roles = await service.resolve({
      personId: "per-admin",
      email: "ADMIN@example.pe",
    });
    expect(roles.isSystemAdmin).toBe(true);
    expect(roles.canVote).toBe(false);
  });

  it("fail-open: puertos caídos dan rol mínimo sin lanzar", async () => {
    const service = createViewerRolesService(
      ports({ memberships: new Error("down"), admins: new Error("down") }),
    );
    const roles = await service.resolve({
      personId: "per-1",
      email: "a@b.pe",
    });
    expect(roles).toMatchObject({
      isSystemAdmin: false,
      isCommunityLead: false,
      canVote: false,
      primaryCommunityId: null,
    });
  });

  it("REQUESTED no vota ni lidera", async () => {
    const service = createViewerRolesService(
      ports({ memberships: [membership({ status: "REQUESTED" })] }),
    );
    const roles = await service.resolve({
      personId: "per-9",
      email: "observadora@example.pe",
    });
    expect(roles.canVote).toBe(false);
    expect(roles.isCommunityLead).toBe(false);
    expect(roles.memberships).toHaveLength(1);
  });
});
