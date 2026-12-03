import type {
  BiometricReferenceStatus,
  LivenessStatus,
  LivenessStep,
} from "./liveness.vo";
import type { DocumentUpload, DocumentVerdict } from "./document.vo";
import type { VerificationVerdict } from "./verification.vo";

export interface IdentityPort {
  uploadDocument(input: {
    personId: string;
    upload: DocumentUpload;
  }): Promise<{ verdict: DocumentVerdict }>;
  documentVerdict(input: {
    personId: string;
    documentRef: string;
  }): Promise<{ verdict: DocumentVerdict }>;
  /**
   * Último examen del par (UC5 historia). Fuente para el reexamen (UC4):
   * `POST /examinations/:id/reexaminations` vincula el examen nuevo al
   * anterior, por eso se necesita su id.
   */
  latestExamination(input: {
    personId: string;
    documentRef: string;
  }): Promise<{
    examinationId: string;
    verdict: DocumentVerdict;
    standing: string;
  } | null>;
  /**
   * Solicita un reexamen del examen indicado y lo examina (UC4 + UC2):
   * devuelve el veredicto del examen nuevo.
   */
  requestReexamination(input: {
    examinationId: string;
  }): Promise<{ examinationId: string; verdict: DocumentVerdict }>;
  referenceStatus(input: {
    personId: string;
  }): Promise<{ status: BiometricReferenceStatus }>;
  enrollReference(input: {
    personId: string;
  }): Promise<{ status: BiometricReferenceStatus }>;
  startLiveness(input: {
    personId: string;
  }): Promise<{ attemptId: string; step: LivenessStep; status: LivenessStatus }>;
  confirmLiveness(input: {
    attemptId: string;
  }): Promise<{
    status: LivenessStatus;
    verdict: VerificationVerdict;
  }>;
}
