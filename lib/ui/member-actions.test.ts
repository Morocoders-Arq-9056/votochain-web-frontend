import { describe, expect, it } from "vitest";
import {
  availableTransitions,
  isCommunityLeadOf,
  partitionRoster,
  transitionNeedsReason,
} from "./member-actions";
import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";

function record(status: MembershipRecord["status"], id: string): MembershipRecord {
  return {
    membershipId: id,
    personId: `per-${id}`,
    communityId: "com-01",
    status,
    role: "OWNER",
    unitCode: null,
    lastVerdict: null,
  };
}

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

describe("transitionNeedsReason", () => {  it("morosidad, suspensión y término exigen motivo", () => {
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
describe("partitionRoster", () => {
  it("separa activas de pendientes conservando el orden", () => {
    const { active, pending } = partitionRoster([
      record("ACTIVE", "mem-1"),
      record("REQUESTED", "mem-2"),
      record("DELINQUENT", "mem-3"),
      record("ACTIVE", "mem-4"),
    ]);
    expect(active.map((r) => r.membershipId)).toEqual(["mem-1", "mem-4"]);
    expect(pending.map((r) => r.membershipId)).toEqual(["mem-2", "mem-3"]);
  });
});

describe("isCommunityLeadOf", () => {
  it("directiva ACTIVE administra su comunidad, no otra", () => {
    const roles = {
      ...ANONYMOUS_ROLES,
      memberships: [
        {
          communityId: "com-01",
          role: "OWNER",
          status: "ACTIVE",
        } as const,
      ],
    };
    expect(isCommunityLeadOf(roles, "com-01")).toBe(true);
    expect(isCommunityLeadOf(roles, "com-02")).toBe(false);
  });

  it("REQUESTED y admin IAM sin membresía no administran", () => {
    const requested = {
      ...ANONYMOUS_ROLES,
      memberships: [
        { communityId: "com-01", role: "PRESIDENT", status: "REQUESTED" },
      ],
    } as typeof ANONYMOUS_ROLES;
    expect(isCommunityLeadOf(requested, "com-01")).toBe(false);
    expect(
      isCommunityLeadOf({ ...ANONYMOUS_ROLES, isSystemAdmin: true }, "com-01"),
    ).toBe(false);
  });
});
