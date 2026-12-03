import { EnterCodeFlow } from "./EnterCodeFlow";

export async function EnterCodeContent({
  searchParams,
}: {
  searchParams: Promise<{ purpose?: string; email?: string; proposal?: string }>;
}) {
  const { purpose, email, proposal } = await searchParams;
  return (
    <EnterCodeFlow
      purpose={purpose === "recovery" ? "recovery" : "vote"}
      email={email}
      proposalId={proposal}
    />
  );
}
