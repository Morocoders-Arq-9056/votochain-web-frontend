"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import { FormField } from "@/components/molecules/FormField";
import { Textarea } from "@/components/atoms/Textarea";
import type { ProposalErrorCode } from "@/lib/domain/voting/proposal.vo";
import {
  NOT_FOUND_TITLE,
  PROPOSALS_COMMUNITY_CLOSED,
  PROPOSALS_COMMUNITY_LABEL,
  PROPOSALS_DRAFT_CREATED,
  PROPOSALS_DRAFT_DETAIL,
  PROPOSALS_DRAFT_SUBMIT,
  PROPOSALS_DRAFT_TITLE,
  PROPOSALS_NOT_ALLOWED,
  PROPOSALS_OPTIONS_HINT,
  PROPOSALS_OPTIONS_LABEL,
  PROPOSALS_SAVE_ERROR,
  UNEXPECTED_TITLE,
} from "@/lib/ui/copy";
import { draftProposal } from "@/app/(voting)/propuestas/actions";

/**
 * Draft form (P22). Presentational container: collects communityId +
 * options (one per line) and delegates to the draftProposal action.
 * Validation errors are friendly es-PE, never technical codes.
 */
export function ProposalDraftForm({
  defaultCommunityId,
  communities,
  onCreated,
}: {
  defaultCommunityId?: string;
  communities?: string[];
  onCreated?: () => void;
}) {
  const router = useRouter();
  const [communityId, setCommunityId] = useState(defaultCommunityId ?? "");
  const [optionsText, setOptionsText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const options = optionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (!communityId.trim() || options.length < 2) {
      setError(PROPOSALS_OPTIONS_HINT);
      return;
    }
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const outcome = await draftProposal({
        communityId: communityId.trim(),
        options,
      });
      if (outcome.ok) {
        setCommunityId(defaultCommunityId ?? "");
        setOptionsText("");
        setNotice(PROPOSALS_DRAFT_CREATED);
        router.refresh();
        onCreated?.();
        return;
      }
      setError(proposalErrorMessage(outcome.code));
    });
  }

  return (
    <section className="flex w-full flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <header className="flex flex-col gap-1">
        <h2 className="font-display text-xl text-text-primary">
          {PROPOSALS_DRAFT_TITLE}
        </h2>
        <p className="text-sm text-text-secondary">{PROPOSALS_DRAFT_DETAIL}</p>
      </header>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        id="draft-community"
        label={PROPOSALS_COMMUNITY_LABEL}
        value={communityId}
        onChange={setCommunityId}
        list="draft-communities"
      />
      <datalist id="draft-communities">
        {(communities ?? []).map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
        <Textarea
          id="draft-options"
          label={PROPOSALS_OPTIONS_LABEL}
          hint={PROPOSALS_OPTIONS_HINT}
          value={optionsText}
          onChange={(event) => setOptionsText(event.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm text-success">
            {notice}
          </p>
        )}
        <div className="form-actions">
          <Button type="submit" disabled={isPending}>
            {PROPOSALS_DRAFT_SUBMIT}
          </Button>
        </div>
      </form>
    </section>
  );
}

function proposalErrorMessage(code: ProposalErrorCode): string {
  switch (code) {
    case "NOT_FOUND":
      return NOT_FOUND_TITLE;
    case "NOT_ALLOWED":
      return PROPOSALS_NOT_ALLOWED;
    case "COMMUNITY_CLOSED":
      return PROPOSALS_COMMUNITY_CLOSED;
    case "UNAVAILABLE":
      return PROPOSALS_SAVE_ERROR;
    default:
      return UNEXPECTED_TITLE;
  }
}
