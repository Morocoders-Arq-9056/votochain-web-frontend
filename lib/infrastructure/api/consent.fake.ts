import type {
  ConsentOutcome,
  ConsentPort,
} from "@/lib/domain/consent/ports";
import type {
  ConsentScope,
  ConsentState,
  GrantConsent,
} from "@/lib/domain/consent/consent.vo";

/** In-memory consent records. Mirrors HTTP semantics (409 already-granted is success). */
export class FakeConsentAdapter implements ConsentPort {
  constructor(private readonly _caso?: string) {}

  private readonly records = new Map<string, ConsentState>();

  private key(personId: string, scope: ConsentScope): string {
    return `${personId}:${scope}`;
  }

  async grant(command: GrantConsent): Promise<ConsentOutcome> {
    this.records.set(this.key(command.personId, command.scope), {
      granted: true,
      policyVersion: command.policyVersion,
      since: new Date().toISOString(),
      standing: "GRANTED",
    });
    return { ok: true };
  }

  async state(input: {
    personId: string;
    scope: ConsentScope;
  }): Promise<ConsentState> {
    return (
      this.records.get(this.key(input.personId, input.scope)) ?? {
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
    const current = await this.state(input);
    this.records.set(this.key(input.personId, input.scope), {
      ...current,
      granted: false,
      standing: "REVOKED",
    });
    return { ok: true };
  }
}
