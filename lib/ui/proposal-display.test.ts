import { describe, expect, it } from "vitest";
import { getProposalDisplay } from "./proposal-display";

describe("getProposalDisplay", () => {
  it("describe las propuestas seed", () => {
    expect(getProposalDisplay("prop-001").title).toBe(
      "Mantenimiento de áreas comunes",
    );
    expect(getProposalDisplay("prop-003").summary).toMatch(/decisivo/i);
  });

  it("desconocidas usan el id como título", () => {
    expect(getProposalDisplay("prop-999")).toEqual({
      title: "prop-999",
      summary: "",
    });
  });
});
