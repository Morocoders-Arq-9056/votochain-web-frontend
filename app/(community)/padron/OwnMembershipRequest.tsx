"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";
import {
  MEMBER_JOIN_DETAIL,
  MEMBER_JOIN_FAILED,
  MEMBER_JOIN_REQUESTED,
  MEMBER_JOIN_SUBMIT,
  MEMBER_JOIN_TITLE,
} from "@/lib/ui/copy";

type OwnMembershipRequestProps = {
  communityId: string;
  ownStatus: MembershipRecord["status"] | null;
  canSelfJoin: boolean;
  onRequest: (communityId: string) => Promise<{ ok: boolean }>;
};

/**
 * Auto-solicitud de ingreso (P17). Presentacional: la decisión vive en el
 * padre (server action `requestOwnMembership`). Miembro ACTIVE → nada;
 * admin IAM → nada (su herramienta es registrar a otros); con solicitud
 * u otro estado → aviso; sin membresía → botón.
 */
export function OwnMembershipRequest({
  communityId,
  ownStatus,
  canSelfJoin,
  onRequest,
}: OwnMembershipRequestProps) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  if (ownStatus === "ACTIVE" || !canSelfJoin) return null;

  async function send() {
    setSending(true);
    setFailed(false);
    try {
      const outcome = await onRequest(communityId);
      if (outcome.ok) setSent(true);
      else setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  const showPending = sent || ownStatus !== null;

  return (
    <section className="flex w-full flex-col gap-3 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card">
      <h2 className="text-base font-semibold text-text-primary">
        {MEMBER_JOIN_TITLE}
      </h2>
      <p className="text-sm text-text-secondary">{MEMBER_JOIN_DETAIL}</p>
      {showPending ? (
        <p role="status" className="text-sm text-success">
          {MEMBER_JOIN_REQUESTED}
        </p>
      ) : (
        <>
          {failed && (
            <p role="alert" className="text-sm text-danger">
              {MEMBER_JOIN_FAILED}
            </p>
          )}
          <div className="form-actions">
            <Button
              type="button"
              loading={sending}
              disabled={sending}
              onClick={() => void send()}
            >
              {MEMBER_JOIN_SUBMIT}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
