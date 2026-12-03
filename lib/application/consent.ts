import type { ConsentPort } from "@/lib/domain/consent/ports";
import { GrantConsentSchema } from "@/lib/domain/consent/consent.vo";
import type { ConsentScope } from "@/lib/domain/consent/consent.vo";

/**
 * Application service (Consent & Compliance, P29). It orchestrates:
 * validates grants as domain VOs, delegates persistence to the port.
 * It holds no business rules of its own.
 */
export function createConsentService(port: ConsentPort) {
  return {
    grant(input: {
      personId: string;
      scope: ConsentScope;
      policyVersion: string;
    }) {
      return port.grant(GrantConsentSchema.parse(input));
    },
    state(input: { personId: string; scope: ConsentScope }) {
      return port.state(input);
    },
    revoke(input: { personId: string; scope: ConsentScope }) {
      return port.revoke(input);
    },
  };
}

export type ConsentService = ReturnType<typeof createConsentService>;
