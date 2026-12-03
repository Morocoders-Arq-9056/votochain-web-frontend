"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import { identityNav } from "@/components/organisms/identityNav";
import type { NavigationItem } from "@/components/organisms/BottomNavigation";
import type {
  EligibilityAnswer,
  MembershipRecord,
} from "@/lib/domain/membership/membership.vo";
import {
  MEMBERSHIP_DETAILS,
  MEMBER_COMMUNITY_LABEL,
  MEMBER_DETAIL_EYEBROW,
  MEMBER_DETAIL_TITLE,
  MEMBER_ELIGIBLE,
  MEMBER_NOT_ELIGIBLE,
  MEMBER_PERSON_LABEL,
  MEMBER_REASON_LABEL,
  MEMBER_REASON_REQUIRED,
  MEMBER_ROLE_LABEL,
  MEMBER_STATUS_LABEL,
  MEMBER_TRANSITION_LABELS,
  MEMBER_UNIT_LABEL,
  MEMBER_UPDATED,
  MEMBERSHIP_MESSAGES,
} from "@/lib/ui/copy";
import {
  availableTransitions,
  transitionNeedsReason,
  type MemberTransitionKind,
} from "@/lib/ui/member-actions";
import { transitionMembership } from "./actions";

const ROLES = ["PRESIDENT", "BOARD_MEMBER", "OWNER"] as const;

export function MemberDetailFlow({
  record,
  eligibility,
  nav,
}: {
  record: MembershipRecord;
  eligibility: EligibilityAnswer | null;
  nav?: NavigationItem[];
}) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [unitCode, setUnitCode] = useState(record.unitCode ?? "");
  const [role, setRole] = useState<(typeof ROLES)[number]>(record.role);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const transitions = availableTransitions(record.status);
  const wantsReason = transitions.some(transitionNeedsReason);

  async function run(
    key: string,
    input: Record<string, string | undefined>,
  ) {
    setPending(key);
    setNotice(null);
    setError(null);
    const outcome = await transitionMembership({
      membershipId: record.membershipId,
      ...input,
    });
    setPending(null);
    if (outcome.ok) {
      setNotice(MEMBER_UPDATED);
      setReason("");
      router.refresh();
    } else {
      setError(
        `${MEMBERSHIP_MESSAGES[outcome.code]} ${MEMBERSHIP_DETAILS[outcome.code]}`,
      );
    }
  }

  function runTransition(kind: MemberTransitionKind) {
    if (transitionNeedsReason(kind) && !reason.trim()) {
      setError(MEMBER_REASON_REQUIRED);
      return;
    }
    void run(kind, { kind, reason: reason.trim() || undefined });
  }

  return (
    <IdentityTemplate
      eyebrow={MEMBER_DETAIL_EYEBROW}
      title={MEMBER_DETAIL_TITLE}
      description={record.membershipId}
      nav={nav ?? identityNav("dashboard")}
    >
      <div className="flex w-full flex-col gap-4">
        <dl className="grid w-full grid-cols-1 gap-3 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-secondary">{MEMBER_PERSON_LABEL}</dt>
            <dd className="text-sm font-semibold text-text-primary">
              {record.personId}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-secondary">{MEMBER_COMMUNITY_LABEL}</dt>
            <dd className="text-sm font-semibold text-text-primary">
              {record.communityId}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-secondary">{MEMBER_STATUS_LABEL}</dt>
            <dd>
              <Badge tone={record.status === "ACTIVE" ? "success" : "warning"}>
                {record.status}
              </Badge>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-secondary">{MEMBER_ELIGIBLE}</dt>
            <dd>
              {eligibility ? (
                <Badge tone={eligibility.eligible ? "success" : "warning"}>
                  {eligibility.eligible
                    ? MEMBER_ELIGIBLE
                    : MEMBER_NOT_ELIGIBLE}
                </Badge>
              ) : (
                <span className="text-sm text-text-secondary">—</span>
              )}
            </dd>
          </div>
        </dl>

        {notice && (
          <p role="status" className="text-sm text-success">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        {wantsReason && (
          <FormField
            id="motivo-transicion"
            label={MEMBER_REASON_LABEL}
            value={reason}
            onChange={setReason}
          />
        )}

        <div className="flex flex-wrap gap-2">
          {transitions.map((kind) => (
            <Button
              key={kind}
              type="button"
              variant="secondary"
              loading={pending === kind}
              onClick={() => runTransition(kind)}
            >
              {MEMBER_TRANSITION_LABELS[kind]}
            </Button>
          ))}
        </div>

        {record.status !== "TERMINATED" && (
          <div className="flex w-full flex-col gap-3 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card">
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-40 flex-1">
                <FormField
                  id="unidad"
                  label={MEMBER_UNIT_LABEL}
                  value={unitCode}
                  onChange={setUnitCode}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                loading={pending === "assignUnit"}
                onClick={() =>
                  run("assignUnit", {
                    kind: "assignUnit",
                    unitCode: unitCode.trim() || undefined,
                  })
                }
              >
                {MEMBER_TRANSITION_LABELS.assignUnit}
              </Button>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <label
                className="flex min-w-40 flex-1 flex-col gap-1 text-sm"
                htmlFor="rol"
              >
                {MEMBER_ROLE_LABEL}
                <select
                  id="rol"
                  className="rounded-field border border-border bg-surface px-3 py-2"
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as (typeof ROLES)[number])
                  }
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </label>
              <Button
                type="button"
                variant="secondary"
                loading={pending === "assignRole"}
                onClick={() => run("assignRole", { kind: "assignRole", role })}
              >
                {MEMBER_TRANSITION_LABELS.assignRole}
              </Button>
            </div>
          </div>
        )}
      </div>
    </IdentityTemplate>
  );
}
