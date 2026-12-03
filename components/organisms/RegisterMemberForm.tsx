"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import {
  MEMBER_PERSON_HINT,
  MEMBER_PERSON_LABEL,
  MEMBER_REGISTER_SUBMIT,
  MEMBER_UNIT_LABEL,
} from "@/lib/ui/copy";

type RegisterMemberFormProps = {
  pending?: boolean;
  serverError?: string | null;
  onSubmit: (input: { personId: string; unitCode?: string }) => void;
};

export function RegisterMemberForm({
  pending,
  serverError,
  onSubmit,
}: RegisterMemberFormProps) {
  const [personId, setPersonId] = useState("");
  const [unitCode, setUnitCode] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          personId: personId.trim(),
          unitCode: unitCode.trim() || undefined,
        });
      }}
      className="flex w-full flex-col gap-[var(--spacing-form-gap-auth)]"
      noValidate
    >
        <div className="flex w-full flex-col gap-1">
          <FormField
            id="persona"
            label={MEMBER_PERSON_LABEL}
            value={personId}
            onChange={setPersonId}
          />
          <p className="text-xs text-text-secondary">{MEMBER_PERSON_HINT}</p>
        </div>
      <FormField
        id="unidad-registro"
        label={MEMBER_UNIT_LABEL}
        value={unitCode}
        onChange={setUnitCode}
      />
      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}
      <Button type="submit" loading={pending}>
        {MEMBER_REGISTER_SUBMIT}
      </Button>
    </form>
  );
}
