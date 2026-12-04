import { getFakeDb, newMockId, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { IdentityPort } from "@/lib/domain/identity/ports";
import type { DocumentVerdict } from "@/lib/domain/identity/document.vo";

/**
 * Identity backed by the shared mock DB. Los `caso` de la cheatsheet
 * (`borrosa`, `nocuincide`, `revision`…) siguen funcionando como overrides;
 * sin `caso`, el veredicto se juzga por el NOMBRE del anverso (convención
 * demo): `foto_dni` aprueba; `foto_borrosa`, `foto_recortada`,
 * `foto_vencida`, `foto_nocoincide` y `foto_revision` fallan en su medida.
 */
export class FakeIdentityAdapter implements IdentityPort {
  constructor(private readonly caso?: string) {}

  private judgeByName(frontName: string): DocumentVerdict {
    const name = frontName.toLowerCase();
    if (name.includes("borrosa")) return "UNREADABLE_BLURRY";
    if (name.includes("recortada")) return "UNREADABLE_CROPPED";
    if (name.includes("vencida")) return "EXPIRED_DOCUMENT";
    if (name.includes("nocoincide") || name.includes("mismatch")) return "MISMATCH";
    if (name.includes("revision")) return "UNDER_REVIEW";
    return "MATCH";
  }

  async uploadDocument(input: {
    personId: string;
    upload: unknown;
  }): Promise<{ verdict: DocumentVerdict }> {
    if (this.caso === "borrosa") return { verdict: "UNREADABLE_BLURRY" };
    if (this.caso === "recortada") return { verdict: "UNREADABLE_CROPPED" };
    if (this.caso === "vencida") return { verdict: "EXPIRED_DOCUMENT" };
    if (this.caso === "nocuincide") return { verdict: "MISMATCH" };
    if (this.caso === "revision") return { verdict: "UNDER_REVIEW" };
    const frontName =
      typeof (input.upload as { frontName?: unknown } | null)?.frontName === "string"
        ? (input.upload as { frontName: string }).frontName
        : "anverso.jpg";
    const verdict = this.judgeByName(frontName);
    const db = await getFakeDb();
    const stored = db.identities.find((i) => i.personId === input.personId);
    if (stored) {
      stored.verdict = verdict;
      stored.examinationId = newMockId("ex");
      stored.examinationStanding = "CONCLUDED";
    } else {
      db.identities.push({
        personId: input.personId,
        documentRef: newMockId("doc"),
        verdict,
        examinationId: newMockId("ex"),
        examinationStanding: "CONCLUDED",
      });
    }
    await saveFakeDb();
    return { verdict };
  }

  async documentVerdict(input: {
    personId: string;
    documentRef: string;
  }): Promise<{ verdict: DocumentVerdict }> {
    if (this.caso === "nocuincide") return { verdict: "MISMATCH" };
    if (this.caso === "revision") return { verdict: "UNDER_REVIEW" };
    const stored = (await getFakeDb()).identities.find((i) => i.personId === input.personId);
    return { verdict: stored?.verdict ?? "MATCH" };
  }

  async latestExamination(input: {
    personId: string;
    documentRef: string;
  }): Promise<{
    examinationId: string;
    verdict: DocumentVerdict;
    standing: string;
  } | null> {
    if (this.caso === "sinexamen") return null;
    if (this.caso === "nocuincide") {
      return {
        examinationId: "ex-fake-1",
        verdict: "MISMATCH",
        standing: "CONCLUDED",
      };
    }
    if (this.caso === "revision") {
      return {
        examinationId: "ex-fake-1",
        verdict: "UNDER_REVIEW",
        standing: "OPEN",
      };
    }
    const stored = (await getFakeDb()).identities.find(
      (i) => i.personId === input.personId,
    );
    if (!stored) return null;
    void input.documentRef;
    return {
      examinationId: stored.examinationId,
      verdict: stored.verdict,
      standing: stored.examinationStanding,
    };
  }

  async requestReexamination(input: {
    examinationId: string;
  }): Promise<{ examinationId: string; verdict: DocumentVerdict }> {
    if (this.caso === "fallida") {
      throw new Error("reexamen no disponible");
    }
    const db = await getFakeDb();
    const stored = db.identities.find((i) => i.examinationId === input.examinationId);
    const examinationId = newMockId("ex");
    if (stored) {
      stored.examinationId = examinationId;
      stored.verdict = "MATCH";
      stored.examinationStanding = "CONCLUDED";
      await saveFakeDb();
    }
    return { examinationId, verdict: "MATCH" };
  }

  async referenceStatus(input: { personId: string }) {
    void input;
    if (this.caso === "stale") return { status: "STALE" as const };
    if (this.caso === "none") return { status: "NONE" as const };
    if (this.caso === "notverified") {
      return { status: "NOT_VERIFIED" as const };
    }
    return { status: "ACTIVE" as const };
  }

  async enrollReference(input: { personId: string }) {
    void input;
    return { status: "ACTIVE" as const };
  }

  async startLiveness(input: { personId: string }) {
    void input;
    return {
      attemptId: newMockId("fake-attempt"),
      step: "LOOK" as const,
      status: "READY" as const,
    };
  }

  async confirmLiveness(input: { attemptId: string }) {
    void input;
    if (this.caso === "noverificado") {
      return { status: "NOT_VERIFIED" as const, verdict: "NOT_VERIFIED" as const };
    }
    if (this.caso === "expirado") {
      return { status: "EXPIRED" as const, verdict: "NOT_VERIFIED" as const };
    }
    return { status: "VERIFIED" as const, verdict: "VERIFIED" as const };
  }
}
