"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { IdentityTemplate } from "@/components/templates/IdentityTemplate";
import { UsersPanel, type UserRowAction } from "@/components/organisms/UsersPanel";
import { identityNav } from "@/components/organisms/identityNav";
import type { NavigationItem } from "@/components/organisms/BottomNavigation";
import { routes } from "@/lib/ui/routes";
import type { ManagedUser } from "@/lib/domain/membership/managed-user.vo";
import type { MembershipAction } from "@/lib/domain/membership/managed-user.vo";
import { applyManagedUserAction, listManagedUsers } from "./actions";
import {
  USERS_DESCRIPTION,
  USERS_ERROR,
  USERS_LOADING,
  USERS_ROLE_FILTER,
  USERS_SEARCH_LABEL,
  USERS_STATUS_FILTER,
  USERS_TITLE,
  USERS_UPDATED,
} from "@/lib/ui/copy";

const ROW_ACTION: Record<UserRowAction, MembershipAction> = {
  grantAdmin: "GRANT_ADMIN",
  revokeAdmin: "REVOKE_ADMIN",
  suspend: "SUSPEND",
  reinstate: "REINSTATE",
};

export function UsersFlow({ nav }: { nav?: NavigationItem[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [standing, setStanding] = useState("");
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<string | null>(null);

  const refresh = useCallback((q: string, r: string, s: string) => {
    listManagedUsers({ query: q, role: r, standing: s })
      .then((result) => {
        if (!result.ok) {
          setError(USERS_ERROR);
          return;
        }
        setUsers(result.page.items);
        setTotal(result.page.total);
        setError(null);
      })
      .catch(() => {
        setError(USERS_ERROR);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    refresh(query, role, standing);
  }, [query, role, standing, refresh]);

  async function runAction(id: string, action: UserRowAction) {
    const key = `${id}:${action === "grantAdmin" || action === "revokeAdmin" ? "role" : "standing"}`;
    setPendingAction(key);
    setNotice(null);
    setError(null);
    try {
      const outcome = await applyManagedUserAction({ userId: id, action: ROW_ACTION[action] });
      if (!outcome.ok) {
        setError(USERS_ERROR);
      } else {
        setNotice(USERS_UPDATED);
        refresh(query, role, standing);
      }
    } catch {
      setError(USERS_ERROR);
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <IdentityTemplate
      title={USERS_TITLE}
      description={USERS_DESCRIPTION}
        nav={nav ?? identityNav("dashboard")}
    >
      {loading ? (
        <p role="status" className="text-sm text-text-secondary">
          {USERS_LOADING}
        </p>
      ) : error && users.length === 0 ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : (
        <>
          {notice && (
            <p role="status" className="text-sm text-success">
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <UsersPanel
            query={query}
            role={role}
            standing={standing}
            users={users}
            total={total}
            pendingAction={pendingAction}
            searchLabel={USERS_SEARCH_LABEL}
            roleLabel={USERS_ROLE_FILTER}
            standingLabel={USERS_STATUS_FILTER}
            onQuery={(value) => {
              setLoading(true);
              setQuery(value);
            }}
            onRole={(value) => {
              setLoading(true);
              setRole(value);
            }}
            onStanding={(value) => {
              setLoading(true);
              setStanding(value);
            }}
            onOpen={(id) => router.push(routes.usuario(id))}
            onAction={(id, action) => void runAction(id, action)}
          />
        </>
      )}
    </IdentityTemplate>
  );
}
