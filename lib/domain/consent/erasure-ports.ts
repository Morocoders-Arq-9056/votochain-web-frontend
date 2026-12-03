import type {
  ErasureConfirmOutcome,
  ErasureStandingAnswer,
  ErasureSubmitOutcome,
} from "./erasure.vo";

/**
 * Erasure port (Ley 29733, UC4–UC5 + UC7 query). Separado de `ConsentPort`
 * (grants + state + revoke): ciclo de vida distinto (P30-P31). La
 * coordinación por owner (UC6) ocurre en el backend; el frontend solo
 * presenta el estado.
 */
export interface ErasurePort {
  submit(personId: string): Promise<ErasureSubmitOutcome>;
  confirm(requestId: string): Promise<ErasureConfirmOutcome>;
  standing(personId: string): Promise<ErasureStandingAnswer>;
}
