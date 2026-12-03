"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { Button } from "@/components/atoms/Button";
import { RegisterForm } from "@/components/organisms/RegisterForm";
import {
  CONTINUE_LABEL,
  REGISTER_CREATED_DETAIL,
  REGISTER_CREATED_TITLE,
  REGISTER_DESCRIPTION,
  REGISTER_DUPLICATE,
  REGISTER_INVALID_EMAIL,
  REGISTER_INVALID_PASSWORD,
  REGISTER_LOGIN_LINK,
  REGISTER_NETWORK_UNREACHABLE,
  REGISTER_TERMS_REQUIRED,
  REGISTER_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { registerUser } from "./actions";
import type { RegisterErrorCode } from "@/lib/domain/auth/register.vo";

const REGISTER_ERROR_COPY: Record<RegisterErrorCode, string> = {
  DUPLICATE: REGISTER_DUPLICATE,
  TERMS_REQUIRED: REGISTER_TERMS_REQUIRED,
  INVALID_PASSWORD: REGISTER_INVALID_PASSWORD,
  INVALID_EMAIL: REGISTER_INVALID_EMAIL,
  NETWORK_UNREACHABLE: REGISTER_NETWORK_UNREACHABLE,
  UNAVAILABLE: REGISTER_NETWORK_UNREACHABLE,
};

export function RegisterFlow() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);

  return (
    <AuthTemplate minHeightClass="lg:min-h-[417px]" title={REGISTER_TITLE} description={REGISTER_DESCRIPTION}>
      {createdEmail ? (
        <div className="flex flex-col gap-2" role="status">
          <p className="text-base font-semibold text-text-primary">{REGISTER_CREATED_TITLE}</p>
          <p className="text-sm text-text-secondary">{REGISTER_CREATED_DETAIL}</p>
          <Button
            type="button"
            onClick={() =>
              router.push(routes.verificarCorreo({ email: createdEmail }))
            }
          >
            {CONTINUE_LABEL}
          </Button>
        </div>
      ) : (
        <RegisterForm
          pending={pending}
          serverError={error}
          loginLinkLabel={REGISTER_LOGIN_LINK}
          onLoginLink={() => router.push(routes.login())}
          onSubmit={async (input) => {
            setPending(true);
            setError(null);
            const outcome = await registerUser(input);
            setPending(false);
            if (outcome.ok) {
              setCreatedEmail(input.email);
            } else {
              setError(REGISTER_ERROR_COPY[outcome.code]);
            }
          }}
        />
      )}
    </AuthTemplate>
  );
}
