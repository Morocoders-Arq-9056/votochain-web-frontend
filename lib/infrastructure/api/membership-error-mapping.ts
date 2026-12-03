import type { MembershipErrorCode } from "@/lib/domain/membership/membership.vo";

/**
 * Single translation point between the backend's membership rejections and
 * the domain's error codes. Source: membership-exception.filter
 * (404 MembershipNotFound/PersonUnknown, 409 live-pair/illegal/role/terminal,
 * 422 CommunityNotAcceptingMembers) plus ValidationPipe 400s.
 */
export function toMembershipErrorCode(
  status: number,
  backendMessage: string,
): MembershipErrorCode {
  if (status === 0) return "UNAVAILABLE";
  if (status === 404) return "NOT_FOUND";
  if (status === 403) return "NOT_ALLOWED";
  if (
    status === 409 &&
    /already covered|already exists|duplicate/i.test(backendMessage)
  ) {
    return "ALREADY_MEMBER";
  }
  if (status === 409 && /role.*active|requires active/i.test(backendMessage)) {
    return "ROLE_REQUIRES_ACTIVE";
  }
  if (status === 409 && /terminal/i.test(backendMessage)) {
    return "TERMINAL";
  }
  if (status === 409) return "ILLEGAL_TRANSITION";
  if (status === 422) return "COMMUNITY_CLOSED";
  if (status >= 500) return "UNAVAILABLE";
  if (status === 400) return "ILLEGAL_TRANSITION";
  return "UNEXPECTED";
}
