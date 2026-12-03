"use server";

import { cookies } from "next/headers";
import { createDocumentService } from "@/lib/application/submit-document";
import { identityPort } from "@/lib/infrastructure/api/composition";

async function personId(): Promise<string> {
  return (await cookies()).get("personId")?.value ?? "";
}

export async function submitDocument(input: {
  documentType: string;
  consent: boolean;
  frontName?: string;
  backName?: string;
  selfieName?: string;
}) {
  const upload = {
    documentType: input.documentType,
    frontName: input.frontName ?? "anverso.jpg",
    backName: input.backName ?? "reverso.jpg",
    selfieName: input.selfieName ?? "rostro.jpg",
    acceptedPolicyVersion: input.consent ? "v1" : "",
  };
  const outcome = await createDocumentService(identityPort()).upload({
    personId: await personId(),
    upload,
  });
  return {
    ...outcome,
    documentRef: `${upload.documentType}:${upload.frontName}`,
  };
}
