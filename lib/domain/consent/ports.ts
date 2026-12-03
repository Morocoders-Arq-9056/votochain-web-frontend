import type {
  ConsentScope,
  ConsentState,
  GrantConsent,
} from "./consent.vo";

export type ConsentOutcome = { ok: true } | { ok: false; code: "UNAVAILABLE" | "UNEXPECTED" };

/**
 * Consent & Compliance port (grants + state + revoke). Erasure and
 * retention stay out of this port (different lifecycle, P30-P31).
 */
export interface ConsentPort {
  grant(command: GrantConsent): Promise<ConsentOutcome>;
  state(input: { personId: string; scope: ConsentScope }): Promise<ConsentState>;
  revoke(input: { personId: string; scope: ConsentScope }): Promise<ConsentOutcome>;
}
