import { Badge } from "@/components/atoms/Badge";
import type { MembershipRecord } from "@/lib/domain/membership/membership.vo";
import {
  ROSTER_COL_MEMBER,
  ROSTER_COL_ROLE,
  ROSTER_COL_STATUS,
  ROSTER_COL_UNIT,
  ROSTER_VIEW_DETAIL,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

function toneFor(status: MembershipRecord["status"]) {
  switch (status) {
    case "ACTIVE":
      return "success" as const;
    case "SUSPENDED":
    case "TERMINATED":
      return "danger" as const;
    default:
      return "warning" as const;
  }
}

/**
 * Roster table (P18). Presentational: renders membership records, emits
 * nothing. Person identity is the membership's personId reference — names
 * live in IAM, never in Membership (User ≠ Member).
 */
export function RosterTable({ records }: { records: MembershipRecord[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-text-secondary">
            <th scope="col" className="px-4 py-4">
              {ROSTER_COL_MEMBER}
            </th>
            <th scope="col" className="px-4 py-4">
              {ROSTER_COL_STATUS}
            </th>
            <th scope="col" className="px-4 py-4">
              {ROSTER_COL_ROLE}
            </th>
            <th scope="col" className="px-4 py-4">
              {ROSTER_COL_UNIT}
            </th>
            <th scope="col" className="px-4 py-4">
              <span className="sr-only">{ROSTER_VIEW_DETAIL}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr
              key={record.membershipId}
              className="border-b border-border last:border-0"
            >
              <td className="px-4 py-3 text-base font-semibold text-text-primary">
                {record.personId}
              </td>
              <td className="px-4 py-3">
                <Badge tone={toneFor(record.status)}>{record.status}</Badge>
              </td>
              <td className="px-4 py-3 text-sm text-text-secondary">
                {record.role}
              </td>
              <td className="px-4 py-3 text-sm text-text-secondary">
                {record.unitCode ?? "—"}
              </td>
              <td className="px-4 py-3">
                <a
                  href={routes.membresia(record.membershipId)}
                  className="text-sm font-semibold text-brand-primary"
                >
                  {ROSTER_VIEW_DETAIL}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
