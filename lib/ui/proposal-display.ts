import {
  PROPOSAL_001_SUMMARY,
  PROPOSAL_001_TITLE,
  PROPOSAL_002_SUMMARY,
  PROPOSAL_002_TITLE,
  PROPOSAL_003_SUMMARY,
  PROPOSAL_003_TITLE,
} from "@/lib/ui/copy";

export interface ProposalDisplay {
  title: string;
  summary: string;
}

const DISPLAY: Record<string, ProposalDisplay> = {
  "prop-001": { title: PROPOSAL_001_TITLE, summary: PROPOSAL_001_SUMMARY },
  "prop-002": { title: PROPOSAL_002_TITLE, summary: PROPOSAL_002_SUMMARY },
  "prop-003": { title: PROPOSAL_003_TITLE, summary: PROPOSAL_003_SUMMARY },
};

/**
 * Textos de presentación de cada propuesta (solo frontend: el backend
 * nunca envía títulos). Desconocidas: el id como título, sin resumen.
 */
export function getProposalDisplay(proposalId: string): ProposalDisplay {
  return DISPLAY[proposalId] ?? { title: proposalId, summary: "" };
}
