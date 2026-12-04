import { getFakeDb, randomTxHash, saveFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { CastVoteCommand } from "@/lib/domain/voting/cast-vote.vo";
import type { VoteDeliveryPort } from "@/lib/domain/voting/ports";
import type { VoterReceipt } from "@/lib/domain/voting/voter-receipt.vo";

/**
 * Delivery adapter backed by the shared mock DB (seeded from fixtures JSON).
 * `castVote` persiste el recibo: votar crea un recibo que luego lee `tally`
 * y `getReceipt`. Idempotente por `authorizationId`: reintentar la misma
 * autorización devuelve el mismo voto (igual que `Idempotency-Key` en HTTP).
 */
export class FakeVotingDeliveryAdapter implements VoteDeliveryPort {
  async castVote(command: CastVoteCommand): Promise<VoterReceipt> {
    const db = await getFakeDb();
    const existing = db.receipts.find((r) => r.voteId === command.authorizationId);
    if (existing) return existing;

    const open = db.proposals.find((p) => p.status === "OPEN");
    const receipt: VoterReceipt = {
      voteId: command.authorizationId,
      proposalId:
        db.proposals.some((p) => p.proposalId === command.authorizationId)
          ? command.authorizationId
          : (open?.proposalId ?? "prop-001"),
      voterAddress: "0x0000000000000000000000000000000000000000",
      choice: command.choice,
      status: "CONFIRMED",
      txHash: randomTxHash(),
    };
    db.receipts.push(receipt);
    await saveFakeDb();
    return receipt;
  }

  async getReceipt(
    proposalId: string,
    voterAddress?: string,
  ): Promise<VoterReceipt | null> {
    const db = await getFakeDb();
    return (
      db.receipts.find(
        (r) =>
          r.proposalId === proposalId &&
          (!voterAddress || r.voterAddress === voterAddress),
      ) ?? null
    );
  }

  async getReceiptById(voteId: string): Promise<VoterReceipt | null> {
    const db = await getFakeDb();
    return db.receipts.find((r) => r.voteId === voteId) ?? null;
  }
}
