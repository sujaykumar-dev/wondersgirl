'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Ban, Shield } from 'lucide-react';
import { AdminNavBar } from '@/components/admin/AdminNavBar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import type { MarketplaceUser, MarketplaceRole } from '@/lib/marketplaceStore';

function AdminUsersInner({ currentAdminEmail }: { currentAdminEmail: string }) {
  const [users, setUsers] = useState<MarketplaceUser[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadUsers = useCallback(async () => {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    if (data.success) setUsers(data.users || []);
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateUser = async (
    u: MarketplaceUser,
    patch: { role?: MarketplaceRole; isSuspended?: boolean; loyaltyPoints?: number }
  ) => {
    setFeedback(null);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userIdOrEmail: u.email,
        ...patch,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setFeedback({ type: 'success', text: `Updated permissions for ${u.email}.` });
      await loadUsers();
    } else {
      setFeedback({ type: 'error', text: data.error || 'Failed to update user.' });
    }
  };

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <AdminNavBar
          title="Users, Role Governance & Rewards"
          subtitle="Promote customers to Sellers or Super Admins, adjust Wonders Circle reward points, or suspend compromised accounts."
        />

        {feedback && (
          <div
            className={`p-4 rounded-2xl text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-900 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="overflow-x-auto rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-4 px-5">User / Email</th>
                <th className="py-4 px-5">Assigned Role</th>
                <th className="py-4 px-5">Reward Points</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Governance Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--wg-border-subtle)]">
              {users.map((u) => {
                const isSelf = u.email.toLowerCase() === currentAdminEmail.toLowerCase();
                return (
                  <tr key={u.id} className="hover:bg-[var(--wg-bg-subtle)]/40">
                    <td className="py-4 px-5">
                      <strong className="text-[var(--wg-text-primary)] block">{u.name}</strong>
                      <span className="text-[var(--wg-text-muted)] font-mono">{u.email}</span>
                    </td>
                    <td className="py-4 px-5">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) =>
                          updateUser(u, { role: e.target.value as MarketplaceRole })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] font-semibold disabled:opacity-50"
                      >
                        <option value="patron">Customer</option>
                        <option value="artisan_vendor">Seller / Vendor</option>
                        <option value="support_agent">Support Agent</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold">{u.loyaltyPoints} pts</span>
                        <button
                          onClick={() => updateUser(u, { loyaltyPoints: u.loyaltyPoints + 100 })}
                          className="px-2 py-0.5 rounded bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-[10px] hover:border-[var(--wg-accent-sage)]"
                        >
                          +100
                        </button>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      {u.isSuspended ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                          Suspended
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-right">
                      {isSelf ? (
                        <span className="text-[11px] text-[var(--wg-text-muted)] inline-flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5" /> Current Admin
                        </span>
                      ) : (
                        <button
                          onClick={() => updateUser(u, { isSuspended: !u.isSuspended })}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 ${
                            u.isSuspended
                              ? 'bg-emerald-600 text-white'
                              : 'bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950/50 dark:text-rose-300'
                          }`}
                        >
                          <Ban className="w-3 h-3" />
                          {u.isSuspended ? 'Reactivate' : 'Suspend Account'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <AdminAuthGate>
      {(user) => <AdminUsersInner currentAdminEmail={user.email} />}
    </AdminAuthGate>
  );
}
