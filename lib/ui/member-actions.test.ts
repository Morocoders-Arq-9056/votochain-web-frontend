import { describe, expect, it } from "vitest";
import {
  availableTransitions,
  transitionNeedsReason,
} from "./member-actions";

describe("availableTransitions", () => {
  it("REQUESTED ofrece activar o terminar", () => {
    expect(availableTransitions("REQUESTED")).toEqual([
      "activate",
      "terminate",
    ]);
  });

  it("ACTIVE ofrece morosidad, suspensión o término", () => {
    expect(availableTransitions("ACTIVE")).toEqual([
      "markDelinquent",
      "suspend",
      "terminate",
    ]);
  });

  it("DELINQUENT ofrece limpiar, suspender o terminar", () => {
    expect(availableTransitions("DELINQUENT")).toEqual([
      "clearDelinquency",
      "suspend",
      "terminate",
    ]);
  });

  it("SUSPENDED ofrece rehabilitar o terminar", () => {
    expect(availableTransitions("SUSPENDED")).toEqual([
      "reinstate",
      "terminate",
    ]);
  });

  it("TERMINATED no ofrece transiciones", () => {
    expect(availableTransitions("TERMINATED")).toEqual([]);
  });
});

describe("transitionNeedsReason", () => {
  it("morosidad, suspensión y término exigen motivo", () => {
    expect(transitionNeedsReason("markDelinquent")).toBe(true);
    expect(transitionNeedsReason("suspend")).toBe(true);
    expect(transitionNeedsReason("terminate")).toBe(true);
  });

  it("activar, limpiar y rehabilitar no piden motivo", () => {
    expect(transitionNeedsReason("activate")).toBe(false);
    expect(transitionNeedsReason("clearDelinquency")).toBe(false);
    expect(transitionNeedsReason("reinstate")).toBe(false);
  });
});
