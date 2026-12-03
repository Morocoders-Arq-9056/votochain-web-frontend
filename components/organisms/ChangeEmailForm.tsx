"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import {
  CHANGE_EMAIL_LABEL,
  CHANGE_EMAIL_SUBMIT,
} from "@/lib/ui/copy";

type ChangeEmailFormProps = {
  pending?: boolean;
  serverError?: string | null;
  onSubmit: (email: string) => void;
};

export function ChangeEmailForm({
  pending,
  serverError,
  onSubmit,
}: ChangeEmailFormProps) {
  const [email, setEmail] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(email.trim());
      }}
      className="flex w-full flex-col gap-[var(--spacing-form-gap-auth)]"
      noValidate
    >
      <FormField
        id="nuevo-correo"
        label={CHANGE_EMAIL_LABEL}
        type="email"
        value={email}
        onChange={setEmail}
      />
      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}
      <Button type="submit" loading={pending}>
        {CHANGE_EMAIL_SUBMIT}
      </Button>
    </form>
  );
}
