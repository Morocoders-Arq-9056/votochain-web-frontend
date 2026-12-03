import type { ErasurePort } from "@/lib/domain/consent/erasure-ports";
import type {
  ErasureConfirmOutcome,
  ErasureStandingAnswer,
  ErasureSubmitOutcome,
} from "@/lib/domain/consent/erasure.vo";

export class FakeErasureAdapter implements ErasurePort {
  constructor(private readonly caso?: string) {}

  async submit(): Promise<ErasureSubmitOutcome> {
    if (this.caso === "abierta") {
      return { ok: false, code: "ALREADY_OPEN" };
    }
    if (this.caso === "fallida") {
      return { ok: false, code: "UNAVAILABLE" };
    }
    return { ok: true, requestId: "ers-fake-1" };
  }

  async confirm(): Promise<ErasureConfirmOutcome> {
    if (this.caso === "fallida") {
      return { ok: false, code: "UNAVAILABLE" };
    }
    return { ok: true };
  }

  async standing(): Promise<ErasureStandingAnswer> {
    if (this.caso === "solicitada") {
      return { standing: "REQUESTED", pending: [], confirmed: [] };
    }
    if (this.caso === "confirmada") {
      return {
        standing: "AWAITING_CONFIRMATIONS",
        pending: ["biometric", "wallet"],
        confirmed: ["membership", "notifications"],
      };
    }
    if (this.caso === "completada") {
      return { standing: "COMPLETED", pending: [], confirmed: [] };
    }
    return { standing: "NONE", pending: [], confirmed: [] };
  }
}
