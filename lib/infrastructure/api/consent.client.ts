import { z } from "zod";
import type {
  ConsentOutcome,
  ConsentPort,
} from "@/lib/domain/consent/ports";
import {
  ConsentStateSchema,
  type ConsentScope,
  type ConsentState,
  type GrantConsent,
} from "@/lib/domain/consent/consent.vo";
import { ApiError, apiFetch } from "@/lib/infrastructure/api-client";

/**
 * Wire shapes of the Consent BC. Never leave infrastructure.
 */
export type ConsentStateResource = {
  granted: boolean;
  policyVersion: string;
  since: string | null;
  standing: string;
};

const ConsentStateResourceSchema = z.object({
  granted: z.boolean(),
  policyVersion: z.string().min(1),
  since: z.string().nullable(),
  standing: z.string().min(1),
});

function toState(dto: ConsentStateResource): ConsentState {
  return ConsentStateSchema.parse(dto);
}

function toOutcome(run: () => Promise<unknown>): Promise<ConsentOutcome> {
  return run()
    .then(() => ({ ok: true as const }))
    .catch((error) => {
      if (error instanceof ApiError) {
        // Granting an already-granted scope answers 409: the consent
        // holds, so the outcome is success, not failure.
        if (error.status === 409) return { ok: true as const };
        if (error.status === 0 || error.status >= 500) {
          return { ok: false as const, code: "UNAVAILABLE" as const };
        }
        return { ok: false as const, code: "UNEXPECTED" as const };
      }
      return { ok: false as const, code: "UNAVAILABLE" as const };
    });
}

/**
 * Adapter for Consent & Compliance (`/consents`). Only grants, state
 * reads and revokes — the P29 surface. Erasure and retention are
 * separate lifecycles (P30-P31), not part of this adapter.
 */
export class HttpConsentAdapter implements ConsentPort {
  async grant(command: GrantConsent): Promise<ConsentOutcome> {
    return toOutcome(() =>
      apiFetch<unknown>("/consents", {
        method: "POST",
        body: JSON.stringify(command),
      }),
    );
  }

  async state(input: {
    personId: string;
    scope: ConsentScope;
  }): Promise<ConsentState> {
    const dto = await apiFetch<ConsentStateResource>(
      `/consents/state?personId=${encodeURIComponent(input.personId)}&scope=${encodeURIComponent(input.scope)}`,
    );
    return toState(ConsentStateResourceSchema.parse(dto));
  }

  async revoke(input: {
    personId: string;
    scope: ConsentScope;
  }): Promise<ConsentOutcome> {
    try {
      await apiFetch<unknown>(
        `/consents/${encodeURIComponent(input.scope)}/revoke`,
        {
          method: "POST",
          body: JSON.stringify({ personId: input.personId }),
        },
      );
      return { ok: true };
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) return { ok: true };
        if (error.status === 0 || error.status >= 500) {
          return { ok: false, code: "UNAVAILABLE" };
        }
        return { ok: false, code: "UNEXPECTED" };
      }
      // Backend answers 200 with a void body: reaching the JSON parse
      // means transport succeeded, so an unparseable (empty) body is
      // success, not failure.
      return { ok: true };
    }
  }
}
