'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Store, CheckCircle2, IndianRupee } from 'lucide-react';
import { AdminNavBar } from '@/components/admin/AdminNavBar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { formatINR } from '@/lib/formatters';
import type { VendorProfile, VendorEarningsSummary } from '@/lib/marketplaceStore';

interface AdminVendorRow extends VendorProfile {
  earnings: VendorEarningsSummary;
  productCount: number;
}

function AdminVendorsInner() {
  const [vendors, setVendors] = useState<AdminVendorRow[]>([]);
  const [payoutRefs, setPayoutRefs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadVendors = useCallback(async () => {
    const res = await fetch('/api/admin/vendors');
    const data = await res.json();
    if (data.success) setVendors(data.vendors || []);
  }, []);

  useEffect(() => {
    loadVendors();
  }, [loadVendors]);

  const updateVendor = async (
    v: AdminVendorRow,
    patch: Partial<VendorProfile>
  ) => {
    const res = await fetch('/api/admin/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: v.userId,
        email: v.email,
        ...patch,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(`Updated seller settings for "${v.storeName}".`);
      await loadVendors();
    }
  };

  const settleBalance = async (v: AdminVendorRow) => {
    const pendingRupees = Math.round(v.earnings.pendingPayoutPaise / 100);
    if (pendingRupees <= 0) return;

    const res = await fetch('/api/admin/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'settle_payout',
        vendorId: v.userId,
        amountRupees: pendingRupees,
        reference: payoutRefs[v.userId] || `IMPS-${Date.now()}`,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(`Settled ${formatINR(v.earnings.pendingPayoutPaise)} to ${v.storeName}.`);
      await loadVendors();
    }
  };

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <AdminNavBar
          title="Sellers, KYC Approval & Payouts"
          subtitle="Verify seller KYC, adjust commission rates, toggle auto-approve listings, and settle IMPS/UPI payouts."
        />

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="space-y-6">
          {vendors.map((v) => (
            <div
              key={v.id}
              className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--wg-border-subtle)] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[var(--wg-accent-sage)]" />
                    <h3 className="font-serif text-xl font-medium">{v.storeName}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        v.kycStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : v.kycStatus === 'suspended'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      KYC: {v.kycStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--wg-text-secondary)] mt-1">
                    {v.email} · GSTIN: <span className="font-mono">{v.gstin || 'Pending'}</span> ·{' '}
                    UPI/Bank: <span className="font-mono">{v.payoutDetails || 'Pending'}</span>
                  </p>
                  <p className="text-[11px] text-[var(--wg-text-muted)] mt-0.5">
                    Pickup: {v.pickupAddress || 'Not updated'} · Listed Products: {v.productCount}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={v.kycStatus}
                    onChange={(e) =>
                      updateVendor(v, {
                        kycStatus: e.target.value as VendorProfile['kycStatus'],
                      })
                    }
                    className="px-3 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold"
                  >
                    <option value="verified">KYC Verified</option>
                    <option value="pending">KYC Pending</option>
                    <option value="suspended">Suspended</option>
                  </select>

                  <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={v.autoApproveProducts}
                      onChange={(e) => updateVendor(v, { autoApproveProducts: e.target.checked })}
                    />
                    <span>Auto-Approve Products</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Commission %</span>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="number"
                      min="0"
                      max="40"
                      defaultValue={v.commissionPercent}
                      onBlur={(e) =>
                        updateVendor(v, { commissionPercent: Number(e.target.value) })
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] font-mono font-bold"
                    />
                    <span>%</span>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Gross Sales</span>
                  <strong className="text-base font-mono mt-1 block">
                    {formatINR(v.earnings.grossSalesPaise)}
                  </strong>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Platform Fee</span>
                  <strong className="text-base font-mono mt-1 block">
                    {formatINR(v.earnings.totalCommissionPaise)}
                  </strong>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Already Settled</span>
                  <strong className="text-base font-mono text-emerald-600 mt-1 block">
                    {formatINR(v.earnings.settledPaise)}
                  </strong>
                </div>
                <div className="p-3.5 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Pending Payout</span>
                  <strong className="text-base font-mono text-amber-600 mt-1 block">
                    {formatINR(v.earnings.pendingPayoutPaise)}
                  </strong>
                </div>
              </div>

              {v.earnings.pendingPayoutPaise > 0 && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <input
                    type="text"
                    placeholder="UTR / IMPS Reference No."
                    value={payoutRefs[v.userId] || ''}
                    onChange={(e) =>
                      setPayoutRefs((prev) => ({ ...prev, [v.userId]: e.target.value }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                  />
                  <button
                    onClick={() => settleBalance(v)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <IndianRupee className="w-3.5 h-3.5" /> Release{' '}
                    {formatINR(v.earnings.pendingPayoutPaise)} Payout
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminVendorsPage() {
  return (
    <AdminAuthGate>
      {() => <AdminVendorsInner />}
    </AdminAuthGate>
  );
}
