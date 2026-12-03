import { describe, expect, it } from "vitest";
import { explorerTxUrl } from "./explorer";

describe("explorerTxUrl", () => {
  it("construye /tx/:hash sobre la base configurada", () => {
    expect(explorerTxUrl("https://explorador.example", "0xabc")).toBe(
      "https://explorador.example/tx/0xabc",
    );
  });

  it("tolera barra final en la base", () => {
    expect(explorerTxUrl("https://explorador.example/", "0xabc")).toBe(
      "https://explorador.example/tx/0xabc",
    );
  });

  it("sin base no hay enlace", () => {
    expect(explorerTxUrl(undefined, "0xabc")).toBeUndefined();
  });
});
