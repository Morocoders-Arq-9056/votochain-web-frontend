import { describe, expect, it } from "vitest";
import { describeViewerRoles } from "./viewer-roles-label";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

describe("describeViewerRoles", () => {
  it("admin muestra administración del sistema", () => {
    expect(
      describeViewerRoles({ ...ANONYMOUS_ROLES, isSystemAdmin: true }),
    ).toBe("Administración del sistema");
  });

  it("directiva muestra cargo y comunidad", () => {
    expect(
      describeViewerRoles({
        ...ANONYMOUS_ROLES,
        isCommunityLead: true,
        canVote: true,
        primaryCommunityId: "com-01",
        memberships: [
          { communityId: "com-01", role: "OWNER", status: "ACTIVE" },
        ],
      }),
    ).toBe("Propietaria · com-01");
  });

  it("REQUESTED sin cargo no finge membresía", () => {
    expect(
      describeViewerRoles({
        ...ANONYMOUS_ROLES,
        memberships: [
          { communityId: "com-01", role: "PRESIDENT", status: "REQUESTED" },
        ],
      }),
    ).toBe("Sin rol asignado");
  });

  it("sin roles informa en claro", () => {
    expect(describeViewerRoles(ANONYMOUS_ROLES)).toBe("Sin rol asignado");
  });
});
