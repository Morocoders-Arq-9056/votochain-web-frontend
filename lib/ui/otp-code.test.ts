import { describe, expect, it } from "vitest";
import { applyOtpDigit } from "./otp-code";

describe("applyOtpDigit", () => {
  it("casilla vacía: inserta en la posición", () => {
    expect(applyOtpDigit("48", 2, "2", 6)).toEqual({
      next: "482",
      advanceTo: 3,
    });
  });

  it("casilla ocupada: reemplaza sin duplicar", () => {
    expect(applyOtpDigit("8", 0, "83", 6)).toEqual({
      next: "3",
      advanceTo: 1,
    });
  });

  it("vacío: borra en la posición sin avanzar", () => {
    expect(applyOtpDigit("48", 1, "", 6)).toEqual({
      next: "4",
      advanceTo: null,
    });
  });

  it("pegado en casilla vacía: distribuye desde ahí", () => {
    expect(applyOtpDigit("", 0, "482913", 6)).toEqual({
      next: "482913",
      advanceTo: 5,
    });
  });

  it("pegado sobre casilla ocupada: descarta el dígito viejo", () => {
    expect(applyOtpDigit("8", 0, "8913", 6)).toEqual({
      next: "913",
      advanceTo: 3,
    });
  });

  it("reemplazo total (autofill SMS): toma el código completo", () => {
    expect(applyOtpDigit("8", 0, "482913", 6)).toEqual({
      next: "482913",
      advanceTo: 5,
    });
  });

  it("ignora letras", () => {
    expect(applyOtpDigit("", 0, "a", 6)).toEqual({
      next: "",
      advanceTo: null,
    });
  });
});
