import { getFakeDb, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import { getProposalDisplay } from "@/lib/ui/proposal-display";
import type { TallyPort } from "@/lib/domain/voting/ports";
import type {
  CloseProposalCommand,
  CloseProposalOutcome,
} from "@/lib/domain/voting/close-proposal.vo";
import type { TallyResult } from "@/lib/domain/voting/tally.vo";
import { participationPercent, tallyPercent } from "@/lib/domain/voting/tally.vo";

/**
 * Tally derived from the shared mock DB: cada propuesta parte de su base
 * (`fixtures/tally-bases.json`, p. ej. prop-003 empatada 49-49-2) y cada
 * recibo CONFIRMED real suma. Votar con `voteDeliveryPort().castVote()`
 * mueve este resultado: el voto decisivo rompe el empate en vivo.
 */
export class FakeTallyAdapter implements TallyPort {
  async getTally(proposalId: string): Promise<TallyResult> {
    const db = await getFakeDb();
    const proposal = db.proposals.find((p) => p.proposalId === proposalId);
    const base = db.tallyBases.find((b) => b.proposalId === proposalId) ?? {
      proposalId,
      si: 48,
      no: 18,
      abstencion: 6,
      eligible: 100,
    };
    const confirmedReceipts = db.receipts.filter(
      (r) => r.proposalId === proposalId && r.status === "CONFIRMED",
    );
    const counts = { SI: base.si, NO: base.no, ABSTENCION: base.abstencion };
    for (const r of confirmedReceipts) {
      if (r.voteId === "demo" && proposalId === "prop-001") continue; // ya contado en la base
      if (r.choice === "SI" || r.choice === "NO" || r.choice === "ABSTENCION") {
        counts[r.choice] += 1;
      }
    }
    const confirmed = counts.SI + counts.NO + counts.ABSTENCION;
    const eligible = Math.max(
      db.memberships.filter(
        (m) => m.communityId === (proposal?.communityId ?? "com-01") && m.status === "ACTIVE",
      ).length * 25,
      confirmed,
      base.eligible,
    );

    return {
      proposalId,
      proposalTitle: getProposalDisplay(proposalId).title,
      options: [
        { value: "SI", label: "Sí", count: counts.SI, percent: tallyPercent(counts.SI, confirmed) },
        { value: "NO", label: "No", count: counts.NO, percent: tallyPercent(counts.NO, confirmed) },
        {
          value: "ABSTENCION",
          label: "Abstención",
          count: counts.ABSTENCION,
          percent: tallyPercent(counts.ABSTENCION, confirmed),
        },
      ],
      confirmed,
      eligible,
      quorumReached: participationPercent(confirmed, eligible) >= 50,
      frozenRule:
        "50%+1 sobre 100 miembros activos al abrir el 12/02/2026 a las 09:00 PET (UTC-5).",
    };
  }

  async closeProposal(
    command: CloseProposalCommand,
  ): Promise<CloseProposalOutcome> {
    if (command.reason.trim().length < 8) {
      return { ok: false, code: "INVALID_REASON" };
    }
    if (!command.confirmedIrreversible) {
      return { ok: true, step: "STEP_1" };
    }
    const db = await getFakeDb();
    const proposal = db.proposals.find((p) => p.proposalId === command.proposalId);
    if (proposal && proposal.status === "OPEN") {
      proposal.status = "CLOSED";
      await saveFakeDb();
    }
    return { ok: true, step: "CLOSED" };
  }

  async closeStep(proposalId: string) {
    const db = await getFakeDb();
    const proposal = db.proposals.find((p) => p.proposalId === proposalId);
    if (proposal?.status === "CLOSED") return { step: "CLOSED" as const };
    return { step: "STEP_1" as const };
  }
}
