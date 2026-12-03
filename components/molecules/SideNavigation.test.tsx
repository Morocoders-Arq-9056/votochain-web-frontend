import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SideNavigation } from "./SideNavigation";

describe("SideNavigation", () => {
  it("muestra los mismos destinos del nav móvil y marca el activo", () => {
    render(
      <SideNavigation
        label="Menú"
        items={[
          { href: "/", label: "Inicio", icon: "home" },
          { href: "/padron?community=com-01", label: "Padrón", icon: "padron", active: true },
          { href: "/usuarios", label: "Usuarios", icon: "users" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: /Padrón/ })).toHaveAttribute(
      "href",
      "/padron?community=com-01",
    );
    expect(screen.getByRole("link", { name: /Usuarios/ })).toHaveAttribute(
      "href",
      "/usuarios",
    );
    expect(screen.getByRole("link", { name: /Padrón/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
