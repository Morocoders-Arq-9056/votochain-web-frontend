import type { NavigationItem } from "./BottomNavigation";
import type { ViewerRoles } from "@/lib/domain/membership/viewer-roles.vo";
import {
  NAV_ACCOUNT,
  NAV_HOME,
  NAV_PADRON,
  NAV_USERS,
  NAV_VERIFICATION,
  NAV_VOTE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

export function identityNav(active: NavigationItem["icon"]): NavigationItem[] {
  return [
    { href: routes.home(), label: NAV_HOME, icon: "dashboard", active: active === "dashboard" },
    { href: routes.votar(), label: NAV_VOTE, icon: "vote", active: active === "vote" },
    {
      href: routes.miVerificacion(),
      label: NAV_VERIFICATION,
      icon: "identity",
      active: active === "identity",
    },
    { href: routes.cuenta(), label: NAV_ACCOUNT, icon: "account", active: active === "account" },
  ];
}

export interface SidebarItem {
  href: string;
  label: string;
  active?: boolean;
}

/**
 * El `VotingTemplate` usa sidebar sin iconos: se deriva del mismo nav por
 * rol para que el menú no cambie entre pantallas.
 */
export function toSidebarItems(nav: NavigationItem[]): SidebarItem[] {
  return nav.map((item) => ({
    href: item.href,
    label: item.label,
    active: item.active,
  }));
}

/**
 * Nav por rol (pantalla mixta): la base de 4 se amplía con Padrón para
 * directivos con membresía ACTIVE y Usuarios para admin IAM. Sin roles
 * (o puertos caídos) devuelve la base — nunca encierra al usuario.
 */
export function roleAwareNav(
  roles: ViewerRoles,
  active: NavigationItem["icon"],
): NavigationItem[] {
  const items: NavigationItem[] = [
    { href: routes.home(), label: NAV_HOME, icon: "dashboard", active: active === "dashboard" },
    { href: routes.votar(), label: NAV_VOTE, icon: "vote", active: active === "vote" },
    {
      href: routes.miVerificacion(),
      label: NAV_VERIFICATION,
      icon: "identity",
      active: active === "identity",
    },
    { href: routes.cuenta(), label: NAV_ACCOUNT, icon: "account", active: active === "account" },
  ];
  // El padrón es visible para todos (lectura): sin comunidad conocida va
  // al selector. Las acciones (registrar, activar) tienen su propio guard.
  items.splice(items.length - 1, 0, {
    href: routes.padron(
      roles.primaryCommunityId
        ? { community: roles.primaryCommunityId }
        : undefined,
    ),
    label: NAV_PADRON,
    icon: "padron",
  });
  if (roles.isSystemAdmin) {
    items.splice(items.length - 1, 0, {
      href: routes.usuarios(),
      label: NAV_USERS,
      icon: "users",
    });
  }
  return items;
}
