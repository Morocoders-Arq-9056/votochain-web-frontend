import { getFakeDb } from "@/lib/infrastructure/api/fake-db";
import type { CommunityPort } from "@/lib/domain/community/ports";
import type { CommunityStandingAnswer, CommunitySummary } from "@/lib/domain/community/community.vo";

export class FakeCommunityAdapter implements CommunityPort {
  constructor(private readonly caso?: string) {}

  async standing(communityId: string): Promise<CommunityStandingAnswer | null> {
    if (this.caso === "desconocida") return null;
    if (this.caso === "suspendida") {
      return {
        standing: "SUSPENDED",
        acceptsMembers: false,
        acceptsProposals: false,
      };
    }
    const stored = (await getFakeDb()).communities.find(
      (c) => c.communityId === communityId,
    )?.standing;
    if (stored) return stored;
    // Compatibilidad: `com-01` del seed siempre existe aunque el id varíe.
    return (
      (await getFakeDb()).communities[0]?.standing ?? {
        standing: "ACTIVE",
        acceptsMembers: true,
        acceptsProposals: true,
      }
    );
  }

  async list(): Promise<CommunitySummary[]> {
    return (await getFakeDb()).communities.map((c) => ({
      communityId: c.communityId,
      standing: c.standing.standing,
    }));
  }
}
