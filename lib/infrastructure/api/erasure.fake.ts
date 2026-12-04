import { getFakeDb, newMockId, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { ErasurePort } from "@/lib/domain/consent/erasure-ports";
import type {
  ErasureConfirmOutcome,
  ErasureStandingAnswer,
  ErasureSubmitOutcome,
} from "@/lib/domain/consent/erasure.vo";

/** Erasure backed by the shared mock DB: submit → confirm → standing. */
export class FakeErasureAdapter implements ErasurePort {
  constructor(private readonly caso?: string) {}

  async submit(personId: string): Promise<ErasureSubmitOutcome> {
    if (this.caso === "abierta") {
      return { ok: false, code: "ALREADY_OPEN" };
    }
    if (this.caso === "fallida") {
      return { ok: false, code: "UNAVAILABLE" };
    }
    const db = await getFakeDb();
    const existing = db.erasures.find((e) => e.personId === personId);
    if (existing && existing.answer.standing !== "COMPLETED") {
      return { ok: false, code: "ALREADY_OPEN" };
    }
    const requestId = newMockId("ers");
    const answer: ErasureStandingAnswer = {
      standing: "REQUESTED",
      pending: [],
      confirmed: [],
    };
    if (existing) existing.answer = answer;
    else db.erasures.push({ personId, requestId, answer });
    await saveFakeDb();
    return { ok: true, requestId };
  }

  async confirm(requestId: string): Promise<ErasureConfirmOutcome> {
    if (this.caso === "fallida") {
      return { ok: false, code: "UNAVAILABLE" };
    }
    const db = await getFakeDb();
    const record = db.erasures.find((e) => e.requestId === requestId);
    if (record) {
      record.answer = {
        standing: "AWAITING_CONFIRMATIONS",
        pending: ["biometric", "wallet"],
        confirmed: ["membership", "notifications"],
      };
      await saveFakeDb();
    }
    return { ok: true };
  }

  async standing(personId: string): Promise<ErasureStandingAnswer> {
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
    return (
      (await getFakeDb()).erasures.find((e) => e.personId === personId)?.answer ?? {
        standing: "NONE",
        pending: [],
        confirmed: [],
      }
    );
  }
}
