import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/infrastructure/api-client";
import type { ErasurePort } from "@/lib/domain/consent/erasure-ports";
import {
  ErasureStandingAnswerSchema,
  type ErasureConfirmOutcome,
  type ErasureStandingAnswer,
  type ErasureSubmitOutcome,
} from "@/lib/domain/consent/erasure.vo";

function toCode(
  error: unknown,
): ErasureSubmitOutcome | ErasureConfirmOutcome {
  if (error instanceof ApiError) {
    if (
      error.status === 409 &&
      /already open|already exists/i.test(error.backendMessage)
    ) {
      return { ok: false, code: "ALREADY_OPEN" };
    }
    if (error.status === 404) {
      return { ok: false, code: "NOT_FOUND" };
    }
    if (error.status === 0 || error.status >= 500) {
      return { ok: false, code: "UNAVAILABLE" };
    }
    return { ok: false, code: "UNEXPECTED" };
  }
  return { ok: false, code: "UNEXPECTED" };
}

const SubmitResponseSchema = z.object({ id: z.string().min(1) });

export class HttpErasureAdapter implements ErasurePort {
  async submit(personId: string): Promise<ErasureSubmitOutcome> {
    try {
      const raw = await apiFetch<unknown>("/erasure-requests", {
        method: "POST",
        body: JSON.stringify({ personId }),
      });
      const parsed = SubmitResponseSchema.safeParse(raw);
      if (!parsed.success) return { ok: false, code: "UNEXPECTED" };
      return { ok: true, requestId: parsed.data.id };
    } catch (error) {
      return toCode(error) as ErasureSubmitOutcome;
    }
  }

  async confirm(requestId: string): Promise<ErasureConfirmOutcome> {
    try {
      await apiFetch(
        `/erasure-requests/${encodeURIComponent(requestId)}/confirm`,
        { method: "POST" },
      );
      return { ok: true };
    } catch (error) {
      return toCode(error) as ErasureConfirmOutcome;
    }
  }

  async standing(personId: string): Promise<ErasureStandingAnswer> {
    const dto = await apiFetch<unknown>(
      `/erasure-requests/standing?personId=${encodeURIComponent(personId)}`,
    );
    const parsed = ErasureStandingAnswerSchema.safeParse(dto);
    if (!parsed.success) {
      return { standing: "NONE", pending: [], confirmed: [] };
    }
    return parsed.data;
  }
}
