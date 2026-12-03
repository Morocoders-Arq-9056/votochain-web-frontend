import { cookies } from "next/headers";
import { AccountFlow } from "./AccountFlow";
import { getOutsideIdentities } from "./actions";

export async function AccountContent() {
  const jar = await cookies();
  const email = jar.get("email")?.value;
  const outsideProviders = await getOutsideIdentities();
  return <AccountFlow email={email} initialOutsideProviders={outsideProviders} />;
}
