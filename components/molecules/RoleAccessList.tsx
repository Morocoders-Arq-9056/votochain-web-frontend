import Link from "next/link";
import type { AccountAccessItem } from "@/lib/ui/account-access";

/**
 * Accesos por rol (pantalla mixta). Presentacional: recibe items y los
 * muestra; la resolución de roles vive en el Server Component.
 */
export function RoleAccessList({
  title,
  items,
}: {
  title: string;
  items: AccountAccessItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section
      aria-label={title}
      className="flex w-full flex-col gap-2 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card"
    >
      <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
      <ul className="flex w-full flex-col gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex w-full flex-col gap-0.5 rounded-field border border-border px-3 py-2"
            >
              <span className="text-sm font-semibold text-brand-primary">
                {item.label}
              </span>
              <span className="text-xs text-text-secondary">
                {item.detail}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
