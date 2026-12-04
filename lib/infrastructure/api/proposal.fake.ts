import { getFakeDb, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { ProposalPort } from "@/lib/domain/voting/ports";
import type {
  DraftProposal,
  Proposal,
  ProposalOutcome,
} from "@/lib/domain/voting/proposal.vo";

/** Proposal lifecycle backed by the shared mock DB. */
export class FakeProposalAdapter implements ProposalPort {
  constructor(private readonly _caso?: string) {}

  private async seed(overrides: Partial<Proposal>): Promise<Proposal> {
    return {
      proposalId: `prop-${(await getFakeDb()).proposals.length + 1}`,
      communityId: "com-01",
      status: "OPEN",
      options: ["SI", "NO", "ABSTENCION"],
      quorum: { threshold: 0.5, basis: "activos" },
      ...overrides,
    };
  }

  async draft(command: DraftProposal): Promise<ProposalOutcome<Proposal>> {
    const db = await getFakeDb();
    const standing = db.communities.find(
      (c) => c.communityId === command.communityId,
    )?.standing;
    if (standing && !standing.acceptsProposals) {
      return { ok: false, code: "COMMUNITY_CLOSED" };
    }
    const proposal = await this.seed({
      communityId: command.communityId,
      status: "DRAFT",
      options: command.options,
      quorum: null,
    });
    db.proposals.push(proposal);
    await saveFakeDb();
    return { ok: true, value: proposal };
  }

  async open(proposalId: string): Promise<ProposalOutcome<Proposal>> {
    const db = await getFakeDb();
    const index = db.proposals.findIndex((p) => p.proposalId === proposalId);
    if (index < 0) return { ok: false, code: "NOT_FOUND" };
    const found = db.proposals[index] as Proposal;
    const opened: Proposal = {
      ...found,
      status: "OPEN",
      quorum: found.quorum ?? { threshold: 0.5, basis: "activos" },
    };
    db.proposals[index] = opened;
    await saveFakeDb();
    return { ok: true, value: opened };
  }

  async list(input: {
    communityId: string;
    status?: Proposal["status"];
  }): Promise<Proposal[]> {
    const db = await getFakeDb();
    return db.proposals.filter(
      (p) =>
        p.communityId === input.communityId &&
        (!input.status || p.status === input.status),
    );
  }

  async getById(proposalId: string): Promise<Proposal | null> {
    const db = await getFakeDb();
    return db.proposals.find((p) => p.proposalId === proposalId) ?? null;
  }
}
