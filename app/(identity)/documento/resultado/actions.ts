"use server";

import { cookies } from "next/headers";
import { createDocumentService } from "@/lib/application/submit-document";
import { identityPort } from "@/lib/infrastructure/api/composition";

async function personId(): Promise<string> {
  return (await cookies()).get("personId")?.value ?? "";
}

/**
 * Lee el último examen del par (UC5 historia). Sin examen o ante fallo de
 * red devuelve null: el resultado presenta el estado vacío.
 */
export async function latestExamination(documentRef: string) {
  try {
    return await createDocumentService(identityPort()).latest({
      personId: await personId(),
      documentRef,
    });
  } catch {
    return null;
  }
}

/**
 * Solicita un reexamen vinculado al examen anterior (UC4) y lo examina (UC2).
 */
export async function requestReexamination(examinationId: string) {
  try {
    const result = await createDocumentService(identityPort()).reexamine({
      examinationId,
    });
    return { ok: true as const, ...result };
  } catch {
    return { ok: false as const };
  }
}
