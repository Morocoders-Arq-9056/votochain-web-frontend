import { LoginFlow } from "./LoginFlow";

export async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ verificado?: string }>;
}) {
  const { verificado } = await searchParams;
  return <LoginFlow verified={verificado === "1"} />;
}
