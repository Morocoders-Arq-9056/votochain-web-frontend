import { ApiError, apiFetch } from "@/lib/infrastructure/api-client";
import type { CommunityPort } from "@/lib/domain/community/ports";
import {
  CommunityStandingAnswerSchema,
  type CommunityStandingAnswer,
} from "@/lib/domain/community/community.vo";

export class HttpCommunityAdapter implements CommunityPort {
  async standing(
    communityId: string,
  ): Promise<CommunityStandingAnswer | null> {
    try {
      const dto = await apiFetch<unknown>(
        `/communities/${encodeURIComponent(communityId)}/standing`,
      );
      const parsed = CommunityStandingAnswerSchema.safeParse(dto);
      if (!parsed.success) return null;
      return parsed.data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      return null;
    }
  }
}
