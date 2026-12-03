import type { ProposalErrorCode } from "@/lib/domain/voting/proposal.vo";

/**
 * Single translation point for proposal lifecycle rejections.
 * Source: voting-exception.filter (404 unknown proposal) plus
 * ValidationPipe 400s and transport failures.
 */
export function toProposalErrorCode(status: number): ProposalErrorCode {
  if (status === 0) return "UNAVAILABLE";
  if (status === 404) return "NOT_FOUND";
  if (status === 403) return "NOT_ALLOWED";
  if (status >= 500) return "UNAVAILABLE";
  if (status === 400) return "UNEXPECTED";
  return "UNEXPECTED";
}
