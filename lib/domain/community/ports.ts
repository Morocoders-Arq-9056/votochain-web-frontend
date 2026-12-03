import type { CommunityStandingAnswer } from "./community.vo";

/**
 * Community port (solo lectura UC10–UC11). El frontend consume el estado de
 * la comunidad para guiar (crear propuesta, pedir autorización); nunca lo
 * administra. `null` = comunidad desconocida o estado ilegible: fail-open,
 * el backend juzga.
 */
export interface CommunityPort {
  standing(communityId: string): Promise<CommunityStandingAnswer | null>;
}
