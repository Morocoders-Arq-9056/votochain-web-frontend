"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import type { Proposal } from "@/lib/domain/voting/proposal.vo";
import { getProposalDisplay } from "@/lib/ui/proposal-display";
import {
  NOT_FOUND_TITLE,
  PROPOSALS_NOT_ALLOWED,
  PROPOSALS_NO_RULE,
  PROPOSALS_OPENED,
  PROPOSALS_OPEN_SUBMIT,
  PROPOSALS_REQUEST_AUTH,
  PROPOSALS_RULE_PREFIX,
  PROPOSALS_VIEW_TALLY,
  UNEXPECTED_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";
import { openProposal } from "../actions";

function toneFor(status: Proposal["status"]) {
  switch (status) {
    case "OPEN":
      return "success" as const;
    case "TALLIED":
    case "CLOSED":
      return "neutral" as const;
    default:
      return "warning" as const;
  }
}

/**
 * Proposal detail (P23). Presentational flow: shows the frozen rule and
 * ballot options, opens the proposal when DRAFT, links to authorization
 * when OPEN and to scrutiny when CLOSED/TALLIED.
 */
export function ProposalDetailFlow({
  proposal,
  canOpen,
}: {
  proposal: Proposal;
  canOpen: boolean;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleOpen() {
    setError(null);
    startTransition(async () => {
      const outcome = await openProposal(proposal.proposalId);
      if (outcome.ok) {
        setNotice(PROPOSALS_OPENED);
        return;
      }
        setError(
          outcome.code === "NOT_FOUND"
            ? NOT_FOUND_TITLE
            : outcome.code === "NOT_ALLOWED"
              ? PROPOSALS_NOT_ALLOWED
              : UNEXPECTED_TITLE,
        );
    });
  }

  const display = getProposalDisplay(proposal.proposalId);

  return (
    <section className="flex w-full flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-xl text-text-primary">
          {display.title}
        </h2>
        {display.summary && (
          <p className="text-sm text-text-secondary">{display.summary}</p>
        )}
        <Badge tone={toneFor(proposal.status)}>{proposal.status}</Badge>
      </header>
      <ul className="flex flex-col gap-1">
        {proposal.options.map((option) => (
          <li key={option} className="text-base text-text-primary">
            {option}
          </li>
        ))}
      </ul>
      <p className="text-sm text-text-secondary">
        {proposal.quorum
          ? `${PROPOSALS_RULE_PREFIX}: ${proposal.quorum.threshold} sobre ${proposal.quorum.basis}`
          : PROPOSALS_NO_RULE}
      </p>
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
      <div className="form-actions">
        {proposal.status === "DRAFT" &&
          (canOpen ? (
            <Button type="button" onClick={handleOpen} disabled={isPending}>
              {PROPOSALS_OPEN_SUBMIT}
            </Button>
          ) : (
            <p role="note" className="text-sm text-text-secondary">
              {PROPOSALS_NOT_ALLOWED}
            </p>
          ))}
        {(proposal.status === "OPEN" || notice) && (
          <a
            href={routes.autorizacion({ proposal: proposal.proposalId })}
            className="text-sm font-semibold text-brand-primary"
          >
            {PROPOSALS_REQUEST_AUTH}
          </a>
        )}
        {(proposal.status === "CLOSED" || proposal.status === "TALLIED") && (
          <a
            href={routes.cierre(proposal.proposalId)}
            className="text-sm font-semibold text-brand-primary"
          >
            {PROPOSALS_VIEW_TALLY}
          </a>
        )}
      </div>
    </section>
  );
}
