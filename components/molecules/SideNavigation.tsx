import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  ICONS,
  type NavigationItem,
} from "@/components/organisms/BottomNavigation";

/**
 * Navegación lateral para viewport desktop (`lg+`). Recibe los mismos items
 * que `BottomNavigation` (ya por rol): el móvil conserva la barra inferior.
 */
export function SideNavigation({
  label,
  items,
}: {
  label: string;
  items: NavigationItem[];
}) {
  return (
    <aside aria-label={label} className="hidden w-[240px] shrink-0 flex-col gap-1 bg-surface p-4 lg:flex">
      <p className="px-2 py-2 text-xs font-semibold tracking-wide text-text-secondary uppercase">
        {label}
      </p>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-3 text-sm",
              item.active
                ? "font-semibold text-brand-primary"
                : "text-text-primary",
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </aside>
  );
}
