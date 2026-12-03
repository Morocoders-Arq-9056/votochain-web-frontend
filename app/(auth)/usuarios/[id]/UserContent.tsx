import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { roleAwareNav } from "@/components/organisms/identityNav";
import { createViewerRolesService } from "@/lib/application/resolve-viewer-roles";
import {
  managedUsersPort,
  membershipPort,
} from "@/lib/infrastructure/api/composition";
import { ANONYMOUS_ROLES } from "@/lib/domain/membership/viewer-roles.vo";
import {
  ACCOUNT_EMAIL_LABEL,
  MEMBER_ROLE_LABEL,
  MEMBER_STATUS_LABEL,
  USERS_PROFILE_MANAGED,
  USERS_PROFILE_TITLE,
  USERS_ROLE_ADMIN_LABEL,
  USERS_ROLE_MEMBER_LABEL,
  USERS_TITLE,
} from "@/lib/ui/copy";
import { routes } from "@/lib/ui/routes";

/**
 * Ficha de persona usuaria (IAM, solo admin). La cuenta propia vive en
 * `/cuenta`: esta ruta nunca muestra datos del visitante.
 */
export async function UserContent({ userId }: { userId: string }) {
  const jar = await cookies();
  const roles = await createViewerRolesService({
    membership: membershipPort(),
    managedUsers: managedUsersPort(),
  })
    .resolve({
      personId: jar.get("personId")?.value ?? "",
      email: jar.get("email")?.value ?? "",
    })
    .catch(() => ANONYMOUS_ROLES);
  if (!roles.isSystemAdmin) notFound();

  const page = await managedUsersPort()
    .list("", "", "")
    .catch(() => null);
  const viewed = page?.items.find((u) => u.id === userId) ?? null;
  if (!viewed) notFound();

  return (
    <IdentityTemplate
      title={USERS_PROFILE_TITLE}
      description={viewed.name}
      nav={roleAwareNav(roles, "dashboard")}
    >
      <dl className="grid w-full grid-cols-1 gap-3 rounded-card border border-border bg-surface p-[var(--panel-pad)] shadow-card sm:grid-cols-2">
        <div>
          <dt className="text-xs text-text-secondary">{ACCOUNT_EMAIL_LABEL}</dt>
          <dd className="text-sm font-semibold text-text-primary">
            {viewed.email}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-text-secondary">{MEMBER_ROLE_LABEL}</dt>
          <dd className="text-sm font-semibold text-text-primary">
            {viewed.role === "ADMIN"
              ? USERS_ROLE_ADMIN_LABEL
              : USERS_ROLE_MEMBER_LABEL}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-text-secondary">{MEMBER_STATUS_LABEL}</dt>
          <dd className="text-sm font-semibold text-text-primary">
            {viewed.standing}
          </dd>
        </div>
      </dl>
      <p className="text-sm text-text-secondary">{USERS_PROFILE_MANAGED}</p>
      <Link
        href={routes.usuarios()}
        className="rounded-field border border-border px-3 py-2 text-center text-sm font-semibold text-text-primary"
      >
        {USERS_TITLE}
      </Link>
    </IdentityTemplate>
  );
}
