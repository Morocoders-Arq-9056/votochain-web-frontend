import type { CommunityPort } from "@/lib/domain/community/ports";
import type { CommunityStandingAnswer } from "@/lib/domain/community/community.vo";

export class FakeCommunityAdapter implements CommunityPort {
  constructor(private readonly caso?: string) {}

  async standing(): Promise<CommunityStandingAnswer | null> {
    if (this.caso === "desconocida") return null;
    if (this.caso === "suspendida") {
      return {
        standing: "SUSPENDED",
        acceptsMembers: false,
        acceptsProposals: false,
      };
    }
    return {
      standing: "ACTIVE",
      acceptsMembers: true,
      acceptsProposals: true,
    };
  }
}
