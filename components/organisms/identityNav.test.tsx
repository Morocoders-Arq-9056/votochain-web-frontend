import { describe, expect, it } from "vitest";
import { roleAwareNav, toSidebarItems } from "./identityNav";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

describe("roleAwareNav", () => {
  it("sin roles devuelve base + Padrón pelado (lectura para todos)", () => {
    const items = roleAwareNav(ANONYMOUS_ROLES, "account");
    expect(items.map((i) => i.label)).toEqual([
      "Inicio",
      "Votar",
      "Verificación",
      "Padrón",
      "Cuenta",
    ]);
    expect(items.find((i) => i.label === "Padrón")?.href).toBe("/padron");
  });

  it("directivo suma Padrón con su comunidad", () => {
    const items = roleAwareNav(
      {
        ...ANONYMOUS_ROLES,
        isCommunityLead: true,
        canVote: true,
        primaryCommunityId: "com-01",
      },
      "dashboard",
    );
    expect(items.map((i) => i.label)).toEqual([
      "Inicio",
      "Votar",
      "Verificación",
      "Padrón",
      "Cuenta",
    ]);
    expect(items.find((i) => i.label === "Padrón")?.href).toBe(
      "/padron?community=com-01",
    );
    expect(items.find((i) => i.label === "Votar")?.href).toBe("/votar");
  });

  it("admin sin membresía también ve Padrón (pelado) y Usuarios", () => {
    const items = roleAwareNav(
      { ...ANONYMOUS_ROLES, isSystemAdmin: true },
      "dashboard",
    );
    expect(items.map((i) => i.label)).toContain("Padrón");
    expect(items.map((i) => i.label)).toContain("Usuarios");
    expect(items.find((i) => i.label === "Padrón")?.href).toBe("/padron");
  });

  it("admin suma Usuarios y conserva Padrón si también es directivo", () => {
    const items = roleAwareNav(
      {
        ...ANONYMOUS_ROLES,
        isSystemAdmin: true,
        isCommunityLead: true,
        primaryCommunityId: "com-01",
      },
      "dashboard",
    );
    expect(items.map((i) => i.label)).toContain("Padrón");
    expect(items.map((i) => i.label)).toContain("Usuarios");
    expect(items.find((i) => i.label === "Usuarios")?.href).toBe("/usuarios");
  });

  it("toSidebarItems deriva el sidebar del mismo nav sin iconos", () => {
    const sidebar = toSidebarItems(
      roleAwareNav(
        {
          ...ANONYMOUS_ROLES,
          isCommunityLead: true,
          primaryCommunityId: "com-01",
        },
        "vote",
      ),
    );
    expect(sidebar.map((i) => i.label)).toEqual([
      "Inicio",
      "Votar",
      "Verificación",
      "Padrón",
      "Cuenta",
    ]);
    expect(sidebar.find((i) => i.active)).toMatchObject({
      label: "Votar",
      href: "/votar",
    });
  });
});
