"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { GetAccounts } from "@/app/fetchers/accounts/fetchusers";
import type { account } from "@/lib/types/account";

export default function UsersPage() {
  const [accounts, setAccounts] = useState<account[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadAccounts() {
      try {
        const result = await GetAccounts();
        if (!cancelled) setAccounts(result);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Failed to load users.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadAccounts();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accounts.filter((account) =>
      !query ||
      (account.name ?? "").toLowerCase().includes(query) ||
      account.email.toLowerCase().includes(query) ||
      String(account.id).includes(query),
    );
  }, [accounts, search]);

  return (
    <section className="admin-users-page">
      <div className="admin-users-page__content">
        <div className="admin-users-page__toolbar">
          <div>
            <span className="admin-users__eyebrow">CUSTOMER DIRECTORY</span>
            <h1>Users</h1>
            <p>Find an account and open its profile and shopping activity.</p>
          </div>
          <label className="admin-users-page__search">
            <span className="sr-only">Search users by name, email, or ID</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users"
              type="search"
              value={search}
            />
          </label>
        </div>

        <section className="admin-users" aria-label="User accounts">
          <div className="admin-users__intro">
            <div>
              <h2>People in your store</h2>
              <p>Choose an email to view that account&apos;s details.</p>
            </div>
            <div className="admin-users__count">
              <strong>{accounts.length}</strong>
              <span>{accounts.length === 1 ? "account" : "accounts"}</span>
            </div>
          </div>

          {loading ? (
            <p className="admin-page__message">Loading users...</p>
          ) : error ? (
            <p className="admin-page__message admin-page__message--error" role="alert">{error}</p>
          ) : (
            <div className="admin-users__list">
              {filteredAccounts.map((account) => (
                <article className="admin-users__row" key={account.id}>
                  {account.imageUrl ? (
                    <Image
                      alt=""
                      className="admin-users__avatar"
                      height={44}
                      src={account.imageUrl}
                      unoptimized
                      width={44}
                    />
                  ) : (
                    <span className="admin-users__avatar" aria-hidden="true">
                      {(account.name || account.email).trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="admin-users__identity">
                    <Link className="admin-users__email" href={`/admin/usersDetailes?accountId=${account.id}`}>
                      {account.email}
                    </Link>
                    <span>{account.name || "Name not provided"}</span>
                  </div>
                  <span className="admin-users__id">ACCOUNT #{account.id}</span>
                  <Link className="admin-users__view-link" href={`/admin/usersDetailes?accountId=${account.id}`}>
                    View details
                  </Link>
                </article>
              ))}
              {filteredAccounts.length === 0 && (
                <p className="admin-users__empty">
                  {accounts.length ? "No users match your search." : "No user accounts found."}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
