import { getFakeDb, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type {
  ConsentOutcome,
  ConsentPort,
} from "@/lib/domain/consent/ports";
import type {
  ConsentScope,
  ConsentState,
  GrantConsent,
} from "@/lib/domain/consent/consent.vo";

/** Consent records backed by the shared mock DB. */
export class FakeConsentAdapter implements ConsentPort {
  constructor(private readonly _caso?: string) {}

  async grant(command: GrantConsent): Promise<ConsentOutcome> {
    const db = await getFakeDb();
    const existing = db.consents.find(
      (c) => c.personId === command.personId && c.scope === command.scope,
    );
    const state: ConsentState = {
      granted: true,
      policyVersion: command.policyVersion,
      since: new Date().toISOString(),
      standing: "GRANTED",
    };
    if (existing) existing.state = state;
    else db.consents.push({ personId: command.personId, scope: command.scope, state });
    await saveFakeDb();
    return { ok: true };
  }

  async state(input: {
    personId: string;
    scope: ConsentScope;
  }): Promise<ConsentState> {
    return (
      (await getFakeDb()).consents.find(
        (c) => c.personId === input.personId && c.scope === input.scope,
      )?.state ?? {
        granted: false,
        policyVersion: "v1",
        since: null,
        standing: "REVOKED",
      }
    );
  }

  async revoke(input: {
    personId: string;
    scope: ConsentScope;
  }): Promise<ConsentOutcome> {
    const db = await getFakeDb();
    const existing = db.consents.find(
      (c) => c.personId === input.personId && c.scope === input.scope,
    );
    if (existing) {
      existing.state = {
        ...existing.state,
        granted: false,
        standing: "REVOKED",
      };
    } else {
      db.consents.push({
        personId: input.personId,
        scope: input.scope,
        state: { granted: false, policyVersion: "v1", since: null, standing: "REVOKED" },
      });
    }
    await saveFakeDb();
    return { ok: true };
  }
}
