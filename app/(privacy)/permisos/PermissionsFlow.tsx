"use client";

import { useState, useTransition } from "react";
import { ConsentCheckbox } from "@/components/atoms/ConsentCheckbox";
import type {
  ConsentScope,
  ConsentState,
} from "@/lib/domain/consent/consent.vo";
import {
  CONSENT_BIOMETRIC_DETAIL,
  CONSENT_BIOMETRIC_LABEL,
  CONSENT_EMAIL_DETAIL,
  CONSENT_EMAIL_LABEL,
  CONSENT_ERROR,
  CONSENT_GRANTED,
  CONSENT_LOADING,
  CONSENT_REVOKED,
  CONSENT_UPDATED,
} from "@/lib/ui/copy";
import { setConsent } from "./actions";

/**
 * Permission switches (P29). Presentational flow: renders one switch per
 * scope with its backend-confirmed state and delegates changes to the
 * setConsent action. Copy is es-PE, never technical.
 */
export function PermissionsFlow({
  initial,
}: {
  initial: { email: ConsentState; biometric: ConsentState };
}) {
  const [states, setStates] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggle(scope: ConsentScope, granted: boolean) {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const outcome = await setConsent(scope, granted);
      if (outcome.ok) {
        const key = scope === "EMAIL_NOTIFICATIONS" ? "email" : "biometric";
        setStates((prev) => ({
          ...prev,
          [key]: { ...prev[key], granted },
        }));
        setNotice(CONSENT_UPDATED);
        return;
      }
      setError(CONSENT_ERROR);
    });
  }

  const rows: {
    id: string;
    label: string;
    detail: string;
    scope: ConsentScope;
    granted: boolean;
  }[] = [
    {
      id: "consent-email",
      label: CONSENT_EMAIL_LABEL,
      detail: CONSENT_EMAIL_DETAIL,
      scope: "EMAIL_NOTIFICATIONS",
      granted: states.email.granted,
    },
    {
      id: "consent-biometric",
      label: CONSENT_BIOMETRIC_LABEL,
      detail: CONSENT_BIOMETRIC_DETAIL,
      scope: "BIOMETRIC_PROCESSING",
      granted: states.biometric.granted,
    },
  ];

  return (
    <div className="flex w-full flex-col gap-4">
      {rows.map((row) => (
        <div
          key={row.id}
          className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-4 shadow-card"
        >
          <ConsentCheckbox
            id={row.id}
            checked={row.granted}
            description={`${row.label}. ${row.detail}`}
            onChange={(checked) => toggle(row.scope, checked)}
          />
          <p className="text-sm text-text-secondary">
            {row.granted ? CONSENT_GRANTED : CONSENT_REVOKED}
          </p>
        </div>
      ))}
      {isPending && (
        <p role="status" className="text-sm text-text-secondary">
          {CONSENT_LOADING}
        </p>
      )}
      {notice && !isPending && (
        <p role="status" className="text-sm text-success">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
