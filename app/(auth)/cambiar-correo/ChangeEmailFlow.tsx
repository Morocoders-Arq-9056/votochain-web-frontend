"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { ChangeEmailForm } from "@/components/organisms/ChangeEmailForm";
import {
  CHANGE_EMAIL_DESCRIPTION,
  CHANGE_EMAIL_DUPLICATE,
  CHANGE_EMAIL_INVALID,
  CHANGE_EMAIL_TITLE,
  CHANGE_EMAIL_UNAVAILABLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { changeEmailAddress } from "./actions";

const ERROR_COPY = {
  DUPLICATE: CHANGE_EMAIL_DUPLICATE,
  INVALID_EMAIL: CHANGE_EMAIL_INVALID,
  UNAVAILABLE: CHANGE_EMAIL_UNAVAILABLE,
} as const;

export function ChangeEmailFlow() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthTemplate title={CHANGE_EMAIL_TITLE} description={CHANGE_EMAIL_DESCRIPTION}>
      <ChangeEmailForm
        pending={pending}
        serverError={error}
        onSubmit={async (email) => {
          setPending(true);
          setError(null);
          const outcome = await changeEmailAddress(email);
          setPending(false);
          if (outcome.ok) {
            router.push(
              routes.verificarCorreo({ email: outcome.email, motivo: "cambiado" }),
            );
          } else {
            setError(ERROR_COPY[outcome.code]);
          }
        }}
      />
    </AuthTemplate>
  );
}
