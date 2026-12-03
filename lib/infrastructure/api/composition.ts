import type { AuthPort } from "@/lib/domain/auth/ports";
import type { CommunityPort } from "@/lib/domain/community/ports";
import type { ConsentPort } from "@/lib/domain/consent/ports";
import type { ErasurePort } from "@/lib/domain/consent/erasure-ports";
import type { IdentityPort } from "@/lib/domain/identity/ports";
import type {
  ManagedUsersPort,
  MembershipPort,
} from "@/lib/domain/membership/ports";
import type { OtpPort } from "@/lib/domain/otp/ports";
import { FakeAuthAdapter } from "@/lib/infrastructure/api/auth.fake";
import { HttpAuthAdapter } from "@/lib/infrastructure/api/auth.client";
import { FakeCommunityAdapter } from "@/lib/infrastructure/api/community.fake";
import { HttpCommunityAdapter } from "@/lib/infrastructure/api/community.client";
import { FakeConsentAdapter } from "@/lib/infrastructure/api/consent.fake";
import { HttpConsentAdapter } from "@/lib/infrastructure/api/consent.client";
import { FakeErasureAdapter } from "@/lib/infrastructure/api/erasure.fake";
import { HttpErasureAdapter } from "@/lib/infrastructure/api/erasure.client";
import { FakeIdentityAdapter } from "@/lib/infrastructure/api/identity.fake";
import { HttpIdentityAdapter } from "@/lib/infrastructure/api/identity.client";
import {
  FakeManagedUsersAdapter,
  FakeMembershipAdapter,
} from "@/lib/infrastructure/api/membership.fake";
import { HttpMembershipAdapter } from "@/lib/infrastructure/api/membership.client";
import { FakeOtpAdapter } from "@/lib/infrastructure/api/otp.fake";
import { HttpOtpAdapter } from "@/lib/infrastructure/api/otp.client";
import type { AuthorizationPort, TallyPort } from "@/lib/domain/voting/ports";
import type { VoteDeliveryPort } from "@/lib/domain/voting/ports";
import type { ProposalPort } from "@/lib/domain/voting/ports";
import { FakeProposalAdapter } from "@/lib/infrastructure/api/proposal.fake";
import { HttpProposalAdapter } from "@/lib/infrastructure/api/proposal.client";
import { FakeTallyAdapter } from "@/lib/infrastructure/api/tally.fake";
import { HttpTallyAdapter } from "@/lib/infrastructure/api/tally.client";
import { FakeAuthorizationAdapter } from "@/lib/infrastructure/api/authorization.fake";
import { VotingAuthorizationAdapter } from "@/lib/infrastructure/api/authorization.client";
import { FakeVotingDeliveryAdapter } from "@/lib/infrastructure/api/voting.fake";
import { VotingDeliveryAdapter } from "@/lib/infrastructure/api/voting.client";
import { env } from "@/lib/infrastructure/env";

/**
 * Composition root: the single place where the application layer is wired to
 * concrete adapters.
 *
 * `USE_MOCK_API=false` (default, see lib/infrastructure/env.ts) talks to the
 * real backend. Set `USE_MOCK_API=true` to run the UI prototype on in-memory
 * Fake adapters without a backend.
 */
export function voteDeliveryPort(): VoteDeliveryPort {
  return env.USE_MOCK_API
    ? new FakeVotingDeliveryAdapter()
    : new VotingDeliveryAdapter();
}

export function authorizationPort(caso?: string): AuthorizationPort {
  if (caso) return new FakeAuthorizationAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeAuthorizationAdapter()
    : new VotingAuthorizationAdapter();
}

export function authPort(caso?: string): AuthPort {
  if (caso) return new FakeAuthAdapter(caso);
  return env.USE_MOCK_API ? new FakeAuthAdapter() : new HttpAuthAdapter();
}

export function communityPort(caso?: string): CommunityPort {
  if (caso) return new FakeCommunityAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeCommunityAdapter()
    : new HttpCommunityAdapter();
}

export function consentPort(caso?: string): ConsentPort {
  if (caso) return new FakeConsentAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeConsentAdapter()
    : new HttpConsentAdapter();
}

export function erasurePort(caso?: string): ErasurePort {
  if (caso) return new FakeErasureAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeErasureAdapter()
    : new HttpErasureAdapter();
}

export function otpPort(caso?: string): OtpPort {
  if (caso) return new FakeOtpAdapter(caso);
  return env.USE_MOCK_API ? new FakeOtpAdapter() : new HttpOtpAdapter();
}

export function identityPort(caso?: string): IdentityPort {
  if (caso) return new FakeIdentityAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeIdentityAdapter()
    : new HttpIdentityAdapter();
}

export function membershipPort(caso?: string): MembershipPort {
  if (caso) return new FakeMembershipAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeMembershipAdapter()
    : new HttpMembershipAdapter();
}

/**
 * IAM-admin projection (P5 user table). Without a backend user-listing
 * endpoint this port is permanently Fake-backed by design.
 */
export function managedUsersPort(): ManagedUsersPort {
  return new FakeManagedUsersAdapter();
}

export function tallyPort(): TallyPort {
  return env.USE_MOCK_API ? new FakeTallyAdapter() : new HttpTallyAdapter();
}

export function proposalPort(caso?: string): ProposalPort {
  if (caso) return new FakeProposalAdapter(caso);
  return env.USE_MOCK_API
    ? new FakeProposalAdapter()
    : new HttpProposalAdapter();
}
