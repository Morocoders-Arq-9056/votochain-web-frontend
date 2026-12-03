import { describe, expect, it } from "vitest";
import { routes } from "./routes";

describe("routes proposal threading", () => {
  it("propaga ?proposal por la cadena de identidad", () => {
    expect(routes.documento({ proposal: "prop-001" })).toBe(
      "/documento?proposal=prop-001",
    );
    expect(routes.documento()).toBe("/documento");
    expect(
      routes.documentoResultado({ documentRef: "DNI:anverso.jpg", proposal: "prop-001" }),
    ).toBe("/documento/resultado?documentRef=DNI%3Aanverso.jpg&proposal=prop-001");
    expect(routes.biometria({ proposal: "prop-001" })).toBe(
      "/biometria?proposal=prop-001",
    );
    expect(routes.pruebaDeVida({ proposal: "prop-001" })).toBe(
      "/prueba-de-vida?proposal=prop-001",
    );
    expect(routes.miVerificacion({ fresh: "1", proposal: "prop-001" })).toBe(
      "/mi-verificacion?proposal=prop-001&fresh=1",
    );
    expect(routes.autorizacion({ proposal: "prop-001" })).toBe(
      "/autorizacion?proposal=prop-001",
    );
    expect(routes.explorar("0xabc")).toBe("/explorar/0xabc");
  });
});
