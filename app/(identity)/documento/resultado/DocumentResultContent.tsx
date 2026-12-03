import { DocumentResultFlow } from "./DocumentResultFlow";
import { latestExamination } from "./actions";

export async function DocumentResultContent({
  searchParams,
}: {
  searchParams: Promise<{ documentRef?: string; proposal?: string }>;
}) {
  const { documentRef, proposal } = await searchParams;
  const examination = documentRef
    ? await latestExamination(documentRef)
    : null;
  return (
    <DocumentResultFlow
      examination={examination}
      documentRef={documentRef}
      proposal={proposal}
    />
  );
}
