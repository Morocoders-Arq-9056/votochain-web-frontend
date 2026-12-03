"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { AccountSecurityPanel } from "@/components/organisms/AccountSecurityPanel";
import { identityNav } from "@/components/organisms/identityNav";
import {
  ACCOUNT_DESCRIPTION,
  ACCOUNT_EYEBROW,
  ACCOUNT_GOOGLE_LINK_INFO,
  ACCOUNT_GOOGLE_UNLINK_FAILED,
  ACCOUNT_GOOGLE_UNLINKED,
  ACCOUNT_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { signOut } from "../login/actions";
import { unlinkOutsideIdentity } from "./actions";

export function AccountFlow({
  email,
  initialOutsideProviders,
}: {
  email?: string;
  initialOutsideProviders?: string[];
}) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [providers, setProviders] = useState<string[]>(
    initialOutsideProviders ?? [],
  );
  const [googlePending, setGooglePending] = useState(false);

  async function handleGoogle() {
    if (providers.length === 0) {
      // Sin OAuth en el frontend no se puede vincular (el backend exige
      // `provider` + `externalId` del prover): se informa en claro.
      setNotice(ACCOUNT_GOOGLE_LINK_INFO);
      return;
    }
    setGooglePending(true);
    setNotice(null);
    const outcome = await unlinkOutsideIdentity(providers[0]);
    setGooglePending(false);
    if (outcome.ok) {
      setProviders([]);
      setNotice(ACCOUNT_GOOGLE_UNLINKED);
    } else {
      setNotice(ACCOUNT_GOOGLE_UNLINK_FAILED);
    }
  }

  return (
    <IdentityTemplate
      eyebrow={ACCOUNT_EYEBROW}
      title={ACCOUNT_TITLE}
      description={ACCOUNT_DESCRIPTION}
      nav={identityNav("account")}
    >
      <AccountSecurityPanel
        email={email ?? "maria.quispe@correo.pe"}
        verified
        outsideLinked={providers.length > 0}
        googlePending={googlePending}
        history={[
          {
            actor: "Sesión actual · Lima",
            occurredAt: "12/02/2026 · 09:10 PET (UTC-5) · María Quispe",
            reason: "Ingreso con contraseña.",
          },
          {
            actor: "Sesión anterior cerrada",
            occurredAt: "11/02/2026 · 18:35 PET (UTC-5) · Sistema",
            reason: "Nuevo inicio de sesión.",
          },
        ]}
        notice={notice}
        onAction={(action) => {
          if (action === "signout") {
            void signOut().finally(() => router.push(routes.login()));
          }
          if (action === "password") router.push(routes.solicitarCodigo());
          if (action === "email") router.push(routes.cambiarCorreo());
          if (action === "google") void handleGoogle();
        }}
      />
    </IdentityTemplate>
  );
}
