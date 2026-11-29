'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { TicketPercent, Plus, CheckCircle2, Settings } from 'lucide-react';
import { AdminNavBar } from '@/components/admin/AdminNavBar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { formatINR } from '@/lib/formatters';
import type { CouponRecord, StoreSettingsRecord } from '@/lib/marketplaceStore';

function AdminCouponsSettingsInner() {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [settings, setSettings] = useState<StoreSettingsRecord | null>(null);

  const [newCode, setNewCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(15);
  const [minOrderRupees, setMinOrderRupees] = useState(1000);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [settingsForm, setSettingsForm] = useState({
    freeShippingThresholdRupees: 999,
    standardShippingRupees: 99,
    expressShippingRupees: 199,
    defaultCommissionPercent: 10,
  });

  const loadData = useCallback(async () => {
    const [cRes, sRes] = await Promise.all([
      fetch('/api/admin/coupons'),
      fetch('/api/admin/settings'),
    ]);
    const [cData, sData] = await Promise.all([cRes.json(), sRes.json()]);
    if (cData.success) setCoupons(cData.coupons || []);
    if (sData.success && sData.settings) {
      setSettings(sData.settings);
      setSettingsForm({
        freeShippingThresholdRupees: Math.round(sData.settings.freeShippingThresholdPaise / 100),
        standardShippingRupees: Math.round(sData.settings.standardShippingPaise / 100),
        expressShippingRupees: Math.round(sData.settings.expressShippingPaise / 100),
        defaultCommissionPercent: sData.settings.defaultCommissionPercent,
      });
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: newCode,
        discountPercent,
        minOrderRupees,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setNewCode('');
      setFeedback(`Created coupon "${data.coupon.code}" (${data.coupon.discountPercent}% off).`);
      await loadData();
    } else {
      setFeedback(data.error);
    }
  };

  const handleToggleCoupon = async (id: string) => {
    await fetch('/api/admin/coupons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    await loadData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsForm),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback('Saved global shipping rules and default marketplace commission rate.');
      await loadData();
    }
  };

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <AdminNavBar
          title="Promo Coupons & Store Rules"
          subtitle="Manage live checkout discount codes, free delivery thresholds in INR, shipping fees, and marketplace commission."
        />

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Coupons Manager */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-6">
            <div className="flex items-center gap-2">
              <TicketPercent className="w-5 h-5 text-[var(--wg-accent-sage)]" />
              <h2 className="font-serif text-2xl font-normal">Discount Coupons</h2>
            </div>

            <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Code (e.g. DIWALI15)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs uppercase font-mono"
              />
              <input
                type="number"
                min="1"
                max="80"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                placeholder="% Off"
                className="px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
              />
              <input
                type="number"
                min="0"
                value={minOrderRupees}
                onChange={(e) => setMinOrderRupees(Number(e.target.value))}
                placeholder="Min ₹"
                className="px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[var(--wg-accent-sage)] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Code
              </button>
            </form>

            <div className="space-y-3">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-sm">{c.code}</span>
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] font-semibold">
                      {c.discountPercent}% OFF
                    </span>
                    <p className="text-[11px] text-[var(--wg-text-muted)] mt-1">
                      Min Order: {formatINR(c.minOrderPaise)} · Used {c.usedCount}/{c.maxUses} times
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggleCoupon(c.id)}
                    className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold ${
                      c.isActive
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                    }`}
                  >
                    {c.isActive ? 'Active (Click to Disable)' : 'Disabled (Enable)'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Store Shipping & Commission Settings */}
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-5 h-fit"
          >
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-[var(--wg-accent-clay)]" />
              <h2 className="font-serif text-2xl font-normal">Global Store Rules</h2>
            </div>

            {settings && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="font-medium block mb-1">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settingsForm.freeShippingThresholdRupees}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        freeShippingThresholdRupees: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] font-mono"
                  />
                </div>
                <div>
                  <label className="font-medium block mb-1">
                    Standard Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settingsForm.standardShippingRupees}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        standardShippingRupees: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] font-mono"
                  />
                </div>
                <div>
                  <label className="font-medium block mb-1">
                    Express Air Delivery Charge (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settingsForm.expressShippingRupees}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        expressShippingRupees: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] font-mono"
                  />
                </div>
                <div>
                  <label className="font-medium block mb-1">
                    Default Seller Commission (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={settingsForm.defaultCommissionPercent}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        defaultCommissionPercent: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] font-mono"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold uppercase tracking-wider hover:opacity-90"
            >
              Save Store Settings
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminCouponsPage() {
  return (
    <AdminAuthGate>
      {() => <AdminCouponsSettingsInner />}
    </AdminAuthGate>
  );
}
