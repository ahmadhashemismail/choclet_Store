"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { GetAccounts } from "@/app/fetchers/accounts/fetchusers";
import type { account } from "@/lib/types/account";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminSkeleton,
  AdminStat,
} from "@/app/components/admin/AdminState";
import Icon from "@/app/components/admin/Icon";
import { initials } from "@/app/components/admin/format";

export default function UsersPage() {
  const [accounts, setAccounts] = useState<account[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadAccounts() {
      setLoading(true);
      setError(null);
      try {
        const result = await GetAccounts();
        if (!cancelled) setAccounts(result);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : "Failed to load users.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadAccounts();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accounts.filter(
      (account) =>
        !query ||
        (account.name ?? "").toLowerCase().includes(query) ||
        account.email.toLowerCase().includes(query) ||
        String(account.id).includes(query),
    );
  }, [accounts, search]);

  const withProfiles = accounts.filter((account) => Boolean(account.imageUrl)).length;

  return (
    <main className="adm-page">
      <AdminPageHeader
        description="Find an account quickly, then open its profile and current shopping activity."
        eyebrow="Customer directory"
        title="Users"
      />

      <div className="adm-stats" aria-label="User summary">
        <AdminStat icon="users" label="Accounts" value={accounts.length} />
        <AdminStat
          icon="user"
          label="With photo"
          value={withProfiles}
          hint={accounts.length ? `${accounts.length - withProfiles} use initials` : undefined}
        />
        <AdminStat
          icon="search"
          label="Matching"
          value={filteredAccounts.length}
          hint={search ? "Current search" : "No filter"}
        />
      </div>

      <section className="adm-card" aria-label="User accounts">
        <div className="adm-list-head">
          <div>
            <p className="adm-eyebrow">People in your store</p>
            <h2>Customer accounts</h2>
            <p>Choose an account to view its details.</p>
          </div>
          <div className="adm-list-head__tools">
            <label className="adm-search">
              <span className="sr-only">Search users by name, email, or ID</span>
              <Icon className="adm-search__icon" name="search" size={16} />
              <input
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users"
                type="search"
                value={search}
              />
            </label>
            <span className="adm-count-chip" aria-live="polite">
              {filteredAccounts.length}
            </span>
          </div>
        </div>

        {error ? (
          <AdminErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : loading ? (
          <AdminSkeleton rows={6} variant="list" />
        ) : filteredAccounts.length === 0 ? (
          <AdminEmptyState
            description={
              accounts.length
                ? "Try a different name, email, or account number."
                : "Customer accounts will appear here after their first sign-in."
            }
            icon={search ? "search" : "users"}
            title={accounts.length ? "No users match your search" : "No user accounts yet"}
            action={
              search ? (
                <button
                  className="adm-btn adm-btn--ghost"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  Clear search
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="adm-people">
            {filteredAccounts.map((account) => (
              <article className="adm-person" key={account.id}>
                {account.imageUrl ? (
                  <Image
                    alt=""
                    className="adm-person__avatar"
                    height={48}
                    src={account.imageUrl}
                    unoptimized
                    width={48}
                  />
                ) : (
                  <span aria-hidden="true" className="adm-person__avatar">
                    {initials(account.name || account.email)}
                  </span>
                )}

                <div className="adm-person__identity">
                  <Link
                    className="adm-person__email"
                    href={`/admin/usersDetailes?accountId=${account.id}`}
                    title={account.email}
                  >
                    {account.email}
                  </Link>
                  <span className="adm-person__name">
                    {account.name || "Name not provided"}
                  </span>
                  <span className="adm-person__id">Account #{account.id}</span>
                </div>

                <Link
                  className="adm-person__action"
                  href={`/admin/usersDetailes?accountId=${account.id}`}
                >
                  View details
                  <Icon name="chevron-right" size={15} />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
