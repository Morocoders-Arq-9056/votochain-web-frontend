import { getFakeDb, newMockId } from "@/lib/infrastructure/api/fake-db";
import type { AuthorizationFacts } from "@/lib/domain/voting/authorization-facts.vo";
import type { AuthorizationPort } from "@/lib/domain/voting/ports";
import { AUTHORIZATION_NOT_MEMBER_REASON } from "@/lib/ui/copy";

/**
 * Authorization facts derived from the shared mock DB: la elegibilidad real
 * del padrón (`memberships.json`) y la biometría (`identities.json`) deciden.
 * Los `caso` de la cheatsheet (`mora`, `noverificado`, `expirada`) se
 * conservan como overrides para la demo.
 */
export class FakeAuthorizationAdapter implements AuthorizationPort {
  constructor(private readonly caso?: string) {}

  async request(input: {
    proposalId: string;
    personId: string;
  }): Promise<AuthorizationFacts> {
    if (this.caso === "mora") {
      return {
        snapshot: {
          membershipStanding: "DELINQUENT",
          verifiedNow: true,
          communityStanding: "ACTIVE",
        },
        authorizationState: "DENIED",
      };
    }
    if (this.caso === "noverificado") {
      return {
        snapshot: {
          membershipStanding: "ACTIVE",
          verifiedNow: false,
          communityStanding: "ACTIVE",
        },
        authorizationState: "DENIED",
      };
    }
    if (this.caso === "expirada") {
      return {
        snapshot: {
          membershipStanding: "ACTIVE",
          verifiedNow: true,
          communityStanding: "ACTIVE",
        },
        authorizationState: "EXPIRED",
      };
    }
    const db = await getFakeDb();
    const proposal = db.proposals.find((p) => p.proposalId === input.proposalId);
    const membership = db.memberships.find(
      (m) =>
        m.personId === input.personId &&
        m.communityId === (proposal?.communityId ?? "com-01"),
    );
    const identity = db.identities.find((i) => i.personId === input.personId);
    if (!membership) {
      return {
        authorizationState: "DENIED",
        denialReason: AUTHORIZATION_NOT_MEMBER_REASON,
      };
    }
    const membershipStanding =
      membership?.status === "DELINQUENT"
        ? "DELINQUENT"
        : membership?.status === "SUSPENDED"
          ? "SUSPENDED"
          : "ACTIVE";
    // Sin identidad registrada la persona aún no se verificó: el checklist
    // muestra "Ir a prueba de vida" y, tras verificar, la autorización sale.
    const verifiedNow = identity ? identity.verdict === "MATCH" : false;
    const communityStanding = "ACTIVE" as const;

    if (membershipStanding !== "ACTIVE" || !verifiedNow) {
      return {
        snapshot: { membershipStanding, verifiedNow, communityStanding },
        authorizationState: "DENIED",
      };
    }
    return {
      snapshot: { membershipStanding, verifiedNow, communityStanding },
      authorizationState: "GRANTED",
      authorization: {
        code: newMockId("AUT"),
        validUntil: "10:05 PET (UTC−5)",
      },
    };
  }
}
