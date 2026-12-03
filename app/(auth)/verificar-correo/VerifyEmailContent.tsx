import { VerifyEmailFlow } from "./VerifyEmailFlow";

export async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; motivo?: string }>;
}) {
  const { email, motivo } = await searchParams;
  return (
    <VerifyEmailFlow
      email={email}
      motivo={
        motivo === "reenviado"
          ? "reenviado"
          : motivo === "cambiado"
            ? "cambiado"
            : motivo === "pendiente"
              ? "pendiente"
              : undefined
      }
    />
  );
}
