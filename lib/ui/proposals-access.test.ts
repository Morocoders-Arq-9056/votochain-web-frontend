import { describe, expect, it } from "vitest";
import { canManageProposals } from "./proposals-access";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

describe("canManageProposals", () => {
  it("directiva ACTIVE sí puede", () => {
    expect(
      canManageProposals(
        {
          ...ANONYMOUS_ROLES,
          memberships: [{ communityId: "com-01", role: "OWNER", status: "ACTIVE" }],
        },
        "com-01",
      ),
    ).toBe(true);
  });

  it("REQUESTED, DELINQUENT u otra comunidad no pueden", () => {
    const requested = {
      ...ANONYMOUS_ROLES,
      memberships: [{ communityId: "com-01", role: "PRESIDENT", status: "REQUESTED" }],
    } as typeof ANONYMOUS_ROLES;
    expect(canManageProposals(requested, "com-01")).toBe(false);

    const delinquent = {
      ...ANONYMOUS_ROLES,
      memberships: [{ communityId: "com-01", role: "OWNER", status: "DELINQUENT" }],
    } as typeof ANONYMOUS_ROLES;
    expect(canManageProposals(delinquent, "com-01")).toBe(false);

    const other = {
      ...ANONYMOUS_ROLES,
      memberships: [{ communityId: "com-02", role: "OWNER", status: "ACTIVE" }],
    } as typeof ANONYMOUS_ROLES;
    expect(canManageProposals(other, "com-01")).toBe(false);
  });

  it("admin IAM sin membresía no puede; sin roles tampoco", () => {
    expect(
      canManageProposals({ ...ANONYMOUS_ROLES, isSystemAdmin: true }, "com-01"),
    ).toBe(false);
    expect(canManageProposals(ANONYMOUS_ROLES, "com-01")).toBe(false);
  });
});
