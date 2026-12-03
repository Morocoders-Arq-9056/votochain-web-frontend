"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RegisterMemberForm } from "@/components/organisms/RegisterMemberForm";
import {
  MEMBERSHIP_DETAILS,
  MEMBER_REGISTERED,
  MEMBER_REGISTER_DESCRIPTION,
  MEMBER_REGISTER_TITLE,
  MEMBERSHIP_MESSAGES,
} from "@/lib/ui/copy";
import { registerMembership } from "./actions";

export function RegisterMemberFlow({
  communityId,
}: {
  communityId: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <section className="flex w-full flex-col gap-3 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card">
      <h2 className="text-base font-semibold text-text-primary">
        {MEMBER_REGISTER_TITLE}
      </h2>
      <p className="text-sm text-text-secondary">
        {MEMBER_REGISTER_DESCRIPTION}
      </p>
      {notice && (
        <p role="status" className="text-sm text-success">
          {notice}
        </p>
      )}
      <RegisterMemberForm
        pending={pending}
        serverError={error}
        onSubmit={async (input) => {
          setPending(true);
          setError(null);
          setNotice(null);
          const outcome = await registerMembership({
            ...input,
            communityId,
          });
          setPending(false);
          if (outcome.ok) {
            setNotice(MEMBER_REGISTERED);
            router.refresh();
          } else {
            setError(
              `${MEMBERSHIP_MESSAGES[outcome.code]} ${MEMBERSHIP_DETAILS[outcome.code]}`,
            );
          }
        }}
      />
    </section>
  );
}
