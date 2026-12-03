import Link from "next/link";
import type { CommunitySummary } from "@/lib/domain/community/community.vo";
import {
  ROSTER_CHOOSE_EMPTY,
  ROSTER_CHOOSE_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

/**
 * Selector de comunidad para el padrón. Presentacional: recibe resúmenes
 * y enlaza a `/padron?community=X`.
 */
export function CommunityPicker({
  communities,
}: {
  communities: CommunitySummary[];
}) {
  if (communities.length === 0) {
    return (
      <p role="status" className="text-sm text-text-secondary">
        {ROSTER_CHOOSE_EMPTY}
      </p>
    );
  }
  return (
    <section
      aria-label={ROSTER_CHOOSE_TITLE}
      className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card"
    >
      <h2 className="text-sm font-semibold text-text-primary">
        {ROSTER_CHOOSE_TITLE}
      </h2>
      <ul className="flex w-full flex-col gap-2">
        {communities.map((c) => (
          <li key={c.communityId}>
            <Link
              href={routes.padron({ community: c.communityId })}
              className="flex w-full items-center justify-between gap-2 rounded-field border border-border px-3 py-2"
            >
              <span className="text-sm font-semibold text-brand-primary">
                {c.communityId}
              </span>
              <span className="text-xs text-text-secondary">{c.standing}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
