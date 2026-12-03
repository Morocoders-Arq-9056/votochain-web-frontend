import { z } from "zod";
import type {
  MembershipOutcome,
  MembershipPort,
} from "@/lib/domain/membership/ports";
import {
  EligibilityAnswerSchema,
  MembershipRecordSchema,
  type EligibilityAnswer,
  type MembershipRecord,
  type RegisterMembership,
  type TransitionReason,
} from "@/lib/domain/membership/membership.vo";
import { ApiError, apiFetch } from "@/lib/infrastructure/api-client";
import { toMembershipErrorCode } from "@/lib/infrastructure/api/membership-error-mapping";

/**
 * Wire shape of the Membership BC (MembershipResource). Never leaves
 * infrastructure: `status`/`role` are validated against the backend's
 * closed sets when mapped into the domain.
 */
export type MembershipResource = {
  membershipId: string;
  personId: string;
  communityId: string;
  status: string;
  role: string;
  unitCode: string | null;
  lastVerdict: string | null;
  lastSnapshotRef?: string | null;
};

export type EligibilityAnswerResource = {
  eligible: boolean;
  snapshotRef: string;
  standingObserved: string;
};

const MembershipResourceSchema = z.object({
  membershipId: z.string().min(1),
  personId: z.string().min(1),
  communityId: z.string().min(1),
  status: z.string().min(1),
  role: z.string().min(1),
  unitCode: z.string().nullable(),
  lastVerdict: z.string().nullable(),
  lastSnapshotRef: z.string().nullable().optional(),
});

function toRecord(dto: MembershipResource): MembershipRecord {
  return MembershipRecordSchema.parse({
    membershipId: dto.membershipId,
    personId: dto.personId,
    communityId: dto.communityId,
    status: dto.status,
    role: dto.role,
    unitCode: dto.unitCode,
    lastVerdict: dto.lastVerdict,
  });
}

function toAnswer(dto: EligibilityAnswerResource): EligibilityAnswer {
  return EligibilityAnswerSchema.parse(dto);
}

function toOutcome(
  run: () => Promise<MembershipResource>,
): Promise<MembershipOutcome<MembershipRecord>> {
  return run()
    .then((raw) => ({ ok: true as const, value: toRecord(MembershipResourceSchema.parse(raw)) }))
    .catch((error) => {
      if (error instanceof ApiError) {
        return {
          ok: false as const,
          code: toMembershipErrorCode(error.status, error.backendMessage),
        };
      }
      if (error instanceof z.ZodError) {
        return { ok: false as const, code: "UNEXPECTED" as const };
      }
      return { ok: false as const, code: "UNAVAILABLE" as const };
    });
}

/**
 * Adapter for the Membership BC (`/memberships`). Reads answer membership
 * state; commands mirror the backend's requery-after-write by returning the
 * re-read record. `judgeEligibility` never 404s: absence answers
 * eligible:false.
 */
export class HttpMembershipAdapter implements MembershipPort {
  async roster(communityId: string): Promise<MembershipRecord[]> {
    const dtos = await apiFetch<MembershipResource[]>(
      `/memberships?communityId=${encodeURIComponent(communityId)}`,
    );
    return z.array(MembershipResourceSchema).parse(dtos).map(toRecord);
  }

  async membershipsByPerson(personId: string): Promise<MembershipRecord[]> {
    const dtos = await apiFetch<MembershipResource[]>(
      `/memberships?personId=${encodeURIComponent(personId)}`,
    );
    return z.array(MembershipResourceSchema).parse(dtos).map(toRecord);
  }

  async getById(membershipId: string): Promise<MembershipRecord | null> {
    try {
      const dto = await apiFetch<MembershipResource>(
        `/memberships/${encodeURIComponent(membershipId)}`,
      );
      return toRecord(MembershipResourceSchema.parse(dto));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  }

  async register(
    command: RegisterMembership,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return toOutcome(() =>
      apiFetch<MembershipResource>("/memberships", {
        method: "POST",
        body: JSON.stringify(command),
      }),
    );
  }

  async judgeEligibility(input: {
    personId: string;
    communityId: string;
  }): Promise<EligibilityAnswer> {
    const dto = await apiFetch<EligibilityAnswerResource>(
      "/memberships/judge-eligibility",
      {
        method: "POST",
        body: JSON.stringify(input),
      },
    );
    return toAnswer(dto);
  }

  async activate(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.transition(membershipId, "activate", "POST");
  }

  async assignUnit(
    membershipId: string,
    unit: { unitCode: string; communityName?: string },
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return toOutcome(() =>
      apiFetch<MembershipResource>(
        `/memberships/${encodeURIComponent(membershipId)}/unit`,
        { method: "PATCH", body: JSON.stringify(unit) },
      ),
    );
  }

  async assignRole(
    membershipId: string,
    role: "PRESIDENT" | "BOARD_MEMBER" | "OWNER",
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return toOutcome(() =>
      apiFetch<MembershipResource>(
        `/memberships/${encodeURIComponent(membershipId)}/role`,
        { method: "PATCH", body: JSON.stringify({ role }) },
      ),
    );
  }

  async markDelinquent(
    membershipId: string,
    reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.transition(membershipId, "mark-delinquent", "POST", reason);
  }

  async clearDelinquency(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.transition(membershipId, "clear-delinquency", "POST");
  }

  async suspend(
    membershipId: string,
    reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.transition(membershipId, "suspend", "POST", reason);
  }

  async reinstate(
    membershipId: string,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.transition(membershipId, "reinstate", "POST");
  }

  async terminate(
    membershipId: string,
    reason: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return this.transition(membershipId, "terminate", "POST", reason);
  }

  private async transition(
    membershipId: string,
    action: string,
    method: "POST",
    body?: TransitionReason,
  ): Promise<MembershipOutcome<MembershipRecord>> {
    return toOutcome(() =>
      apiFetch<MembershipResource>(
        `/memberships/${encodeURIComponent(membershipId)}/${action}`,
        {
          method,
          body: body ? JSON.stringify(body) : undefined,
        },
      ),
    );
  }
}
