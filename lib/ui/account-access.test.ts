import { describe, expect, it } from "vitest";
import { buildAccessItems } from "./account-access";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

describe("buildAccessItems", () => {
  it("sin membresías invita a unirse", () => {
    const items = buildAccessItems(ANONYMOUS_ROLES);
    expect(items.map((i) => i.label)).toEqual(["Únase a una comunidad"]);
    expect(items[0]?.href).toBe("/padron");
  });

  it("solicitud pendiente enlaza a su comunidad", () => {
    const items = buildAccessItems({
      ...ANONYMOUS_ROLES,
      memberships: [
        { communityId: "com-01", role: "PRESIDENT", status: "REQUESTED" },
      ],
    });
    expect(items).toHaveLength(1);
    expect(items[0]?.href).toBe("/padron?community=com-01");
    expect(items[0]?.label).toMatch(/pendiente/i);
  });

  it("directiva activa ve padrón y propuestas con comunidad", () => {
    const items = buildAccessItems({
      ...ANONYMOUS_ROLES,
      isCommunityLead: true,
      canVote: true,
      primaryCommunityId: "com-01",
      memberships: [{ communityId: "com-01", role: "OWNER", status: "ACTIVE" }],
    });
    expect(items.map((i) => i.href)).toEqual([
      "/padron?community=com-01",
      "/propuestas?community=com-01",
    ]);
  });

  it("admin sin membresía ve padrón, propuestas y usuarios", () => {
    const items = buildAccessItems({
      ...ANONYMOUS_ROLES,
      isSystemAdmin: true,
    });
    expect(items.map((i) => i.href)).toEqual([
      "/padron",
      "/propuestas",
      "/usuarios",
    ]);
  });
});
