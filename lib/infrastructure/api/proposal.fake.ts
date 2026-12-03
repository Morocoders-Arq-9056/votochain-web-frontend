import type { ProposalPort } from "@/lib/domain/voting/ports";
import type {
  DraftProposal,
  Proposal,
  ProposalOutcome,
} from "@/lib/domain/voting/proposal.vo";

function seed(overrides: Partial<Proposal>): Proposal {
  return {
    proposalId: "prop-001",
    communityId: "com-01",
    status: "OPEN",
    options: ["SI", "NO", "ABSTENCION"],
    quorum: { threshold: 0.5, basis: "activos" },
    ...overrides,
  };
}

/** In-memory proposal lifecycle. Mirrors HTTP semantics. */
export class FakeProposalAdapter implements ProposalPort {
  constructor(private readonly _caso?: string) {}

  private readonly proposals: Proposal[] = [
    seed({}),
    seed({
      proposalId: "prop-002",
      status: "DRAFT",
      options: ["SI", "NO"],
      quorum: null,
    }),
  ];

  async draft(command: DraftProposal): Promise<ProposalOutcome<Proposal>> {
    const proposal = seed({
      proposalId: `prop-${this.proposals.length + 1}`,
      communityId: command.communityId,
      status: "DRAFT",
      options: command.options,
      quorum: null,
    });
    this.proposals.push(proposal);
    return { ok: true, value: proposal };
  }

  async open(proposalId: string): Promise<ProposalOutcome<Proposal>> {
    const found = this.proposals.find((p) => p.proposalId === proposalId);
    if (!found) return { ok: false, code: "NOT_FOUND" };
    const opened: Proposal = {
      ...found,
      status: "OPEN",
      quorum: found.quorum ?? { threshold: 0.5, basis: "activos" },
    };
    this.proposals.splice(this.proposals.indexOf(found), 1, opened);
    return { ok: true, value: opened };
  }

  async list(input: {
    communityId: string;
    status?: Proposal["status"];
  }): Promise<Proposal[]> {
    return this.proposals.filter(
      (p) =>
        p.communityId === input.communityId &&
        (!input.status || p.status === input.status),
    );
  }

  async getById(proposalId: string): Promise<Proposal | null> {
    return this.proposals.find((p) => p.proposalId === proposalId) ?? null;
  }
}
