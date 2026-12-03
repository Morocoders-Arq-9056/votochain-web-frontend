"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { Button } from "@/components/atoms/Button";
import { AccountSecurityPanel } from "@/components/organisms/AccountSecurityPanel";
import { identityNav } from "@/components/organisms/identityNav";
import type { NavigationItem } from "@/components/organisms/BottomNavigation";
import { RoleAccessList } from "@/components/molecules/RoleAccessList";
import type { AccountAccessItem } from "@/lib/ui/account-access";
import {
  ACCOUNT_DESCRIPTION,
  ACCOUNT_EYEBROW,
  ACCOUNT_GOOGLE_LINK_INFO,
  ACCOUNT_GOOGLE_UNLINK_FAILED,
  ACCOUNT_GOOGLE_UNLINKED,
  ACCOUNT_PERSON_CODE_COPIED,
  ACCOUNT_PERSON_CODE_COPY,
  ACCOUNT_PERSON_CODE_DETAIL,
  ACCOUNT_PERSON_CODE_LABEL,
  ACCOUNT_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { signOut } from "../login/actions";
import { unlinkOutsideIdentity } from "./actions";

export function AccountFlow({
  email,
  personCode,
  initialOutsideProviders,
  nav,
  accessTitle,
  accessItems,
  rolesLabel,
}: {
  email?: string;
  personCode?: string;
  initialOutsideProviders?: string[];
  nav?: NavigationItem[];
  accessTitle?: string;
  accessItems?: AccountAccessItem[];
  rolesLabel?: string;
}) {
  const router = useRouter();
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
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
      nav={nav ?? identityNav("account")}
    >
      <RoleAccessList title={accessTitle ?? ""} items={accessItems ?? []} />
      {personCode && (
        <section
          aria-label={ACCOUNT_PERSON_CODE_LABEL}
          className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card"
        >
          <h2 className="text-sm font-semibold text-text-primary">
            {ACCOUNT_PERSON_CODE_LABEL}
          </h2>
          <p className="text-xs text-text-secondary">
            {ACCOUNT_PERSON_CODE_DETAIL}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded-field border border-border bg-bg px-3 py-2 text-sm font-semibold text-text-primary">
              {personCode}
            </code>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setCopied(false);
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard
                    .writeText(personCode)
                    .then(() => setCopied(true))
                    .catch(() => setCopied(false));
                }
              }}
            >
              {ACCOUNT_PERSON_CODE_COPY}
            </Button>
          </div>
          {copied && (
            <p role="status" className="text-sm text-success">
              {ACCOUNT_PERSON_CODE_COPIED}
            </p>
          )}
        </section>
      )}
      <AccountSecurityPanel
        email={email ?? "maria.quispe@correo.pe"}
        rolesLabel={rolesLabel}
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
