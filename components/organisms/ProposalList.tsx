import { Badge } from "@/components/atoms/Badge";
import type { Proposal } from "@/lib/domain/voting/proposal.vo";
import { PROPOSALS_VIEW_DETAIL } from "@/lib/ui/copy";
import { getProposalDisplay } from "@/lib/ui/proposal-display";
import { routes } from "@/lib/ui/routes";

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
 * Proposal list (P21). Presentational: renders proposals, navigates via
 * routes. Titles never come from the server — the proposalId reference
 * is the stable identifier.
 */
export function ProposalList({ proposals }: { proposals: Proposal[] }) {
  return (
    <ul className="flex w-full flex-col gap-3">
      {proposals.map((proposal) => {
        const display = getProposalDisplay(proposal.proposalId);
        return (
          <li
            key={proposal.proposalId}
            className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-base font-semibold text-text-primary">
                {display.title}
              </span>
              <Badge tone={toneFor(proposal.status)}>{proposal.status}</Badge>
            </div>
            {display.summary && (
              <p className="text-sm text-text-secondary">{display.summary}</p>
            )}
            <p className="text-sm text-text-secondary">
              {proposal.options.join(" · ")}
            </p>
            <a
              href={routes.propuesta(proposal.proposalId)}
              className="text-sm font-semibold text-brand-primary"
            >
              {PROPOSALS_VIEW_DETAIL}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
