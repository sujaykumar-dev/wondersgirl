'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Package,
  Search,
  Truck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Calendar,
} from 'lucide-react';
import { formatINR } from '@/lib/formatters';

interface TrackedOrder {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string;
  createdAt: string;
  totalCents: number;
  courierName: string;
  trackingNumber: string;
  shippingAddress: {
    city: string;
    state?: string;
    postalCode?: string;
  };
  items: Array<{
    title: string;
    size: string;
    colorName: string;
    quantity: number;
    unitPriceCents: number;
    imageUrl?: string;
    itemStatus: string;
  }>;
}

function OrderTrackingInner() {
  const searchParams = useSearchParams();
  const initialOrderParam = searchParams.get('orderNumber') || '';

  const [orderNumber, setOrderNumber] = useState(initialOrderParam);
  const [contact, setContact] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderNumber.trim()) return;

    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber: orderNumber.trim(),
          contact: contact.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.success && data.order) {
        setOrder(data.order);
      } else {
        setError(data.error || 'No matching order found.');
      }
    } catch {
      setError('Unable to fetch tracking updates. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { key: 'paid', label: 'Order Confirmed', icon: CheckCircle2 },
    { key: 'packed', label: 'Packed by Seller', icon: Package },
    { key: 'shipped', label: 'Dispatched in Transit', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
  ];

  const getStepStatus = (stepKey: string, currentStatus: string) => {
    const orderRanks: Record<string, number> = {
      pending: 0,
      paid: 1,
      packed: 2,
      shipped: 3,
      fulfilled: 4,
      delivered: 4,
    };
    const stepRank = orderRanks[stepKey] ?? 0;
    const currentRank = orderRanks[currentStatus] ?? 1;

    if (currentRank > stepRank) return 'completed';
    if (currentRank === stepRank) return 'current';
    return 'upcoming';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 text-[var(--wg-text-primary)]">
      {/* Editorial Header */}
      <div className="text-center space-y-3 mb-10 pb-8 border-b border-[var(--wg-border-subtle)]">
        <span className="text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
          Live Logistics Updates
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal">
          Track Your Delivery
        </h1>
        <p className="text-sm text-[var(--wg-text-secondary)] max-w-lg mx-auto">
          Enter your Order ID (from your confirmation email/receipt) to view live courier dispatch status.
        </p>
      </div>

      {/* Lookup Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm mb-10">
        <form onSubmit={handleTrack} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wg-text-secondary)] mb-1.5">
                Order Number *
              </label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. WG-2026-69371"
                required
                className="w-full px-4 py-3 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-sm text-[var(--wg-text-primary)] placeholder-[var(--wg-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)] font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--wg-text-secondary)] mb-1.5">
                Email or Mobile Number (Optional)
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="e.g. priya.sharma@gmail.com"
                className="w-full px-4 py-3 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-sm text-[var(--wg-text-primary)] placeholder-[var(--wg-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[var(--wg-text-muted)]">
              Example test orders: <code className="font-mono font-semibold text-[var(--wg-accent-sage)] cursor-pointer" onClick={() => setOrderNumber('WG-2026-69371')}>WG-2026-69371</code> or <code className="font-mono font-semibold text-[var(--wg-accent-sage)] cursor-pointer" onClick={() => setOrderNumber('WG-2026-41982')}>WG-2026-41982</code>
            </span>

            <button
              type="submit"
              disabled={loading || !orderNumber.trim()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-xs font-semibold uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Track Package</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 font-medium">
            {error}
          </div>
        )}
      </div>

      {/* Order Status Display Card */}
      {order && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-8 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[var(--wg-border-subtle)] gap-4">
            <div>
              <span className="text-xs text-[var(--wg-text-secondary)] uppercase tracking-wider font-semibold">
                Tracking Details for:
              </span>
              <h2 className="font-serif text-2xl text-[var(--wg-text-primary)] font-normal flex items-center gap-2 mt-0.5">
                <span>{order.orderNumber}</span>
                <span className="text-xs font-sans font-semibold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  {order.status}
                </span>
              </h2>
            </div>

            <div className="text-sm sm:text-right space-y-1">
              <span className="text-xs text-[var(--wg-text-secondary)] block">
                Total Amount: <strong className="text-[var(--wg-text-primary)] font-mono">{formatINR(order.totalCents)}</strong>
              </span>
              <span className="text-xs text-[var(--wg-text-secondary)] block">
                Destination: <strong className="text-[var(--wg-text-primary)]">{order.shippingAddress.city}, {order.shippingAddress.postalCode}</strong>
              </span>
            </div>
          </div>

          {/* Stepper Progress Bar */}
          <div className="py-4">
            <div className="grid grid-cols-4 gap-2 text-center">
              {steps.map((st) => {
                const state = getStepStatus(st.key, order.status);
                const Icon = st.icon;
                return (
                  <div key={st.key} className="space-y-2">
                    <div
                      className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center transition-all ${
                        state === 'completed'
                          ? 'bg-emerald-600 text-white shadow-md'
                          : state === 'current'
                          ? 'bg-[var(--wg-accent-sage)] text-white ring-4 ring-[var(--wg-accent-sage)]/20 shadow-md animate-pulse'
                          : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)] border border-[var(--wg-border-subtle)]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`block text-[11px] font-medium leading-tight ${
                        state === 'completed' || state === 'current'
                          ? 'text-[var(--wg-text-primary)] font-semibold'
                          : 'text-[var(--wg-text-muted)]'
                      }`}
                    >
                      {st.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Logistics Courier Card */}
          <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sand-200 dark:bg-stone-800 flex items-center justify-center text-[var(--wg-accent-sage)] shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <span className="font-semibold text-[var(--wg-text-primary)] block">
                  Courier: {order.courierName}
                </span>
                <span className="text-[var(--wg-text-secondary)] font-mono">
                  AWB Tracking #: {order.trackingNumber}
                </span>
              </div>
            </div>

            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Doorstep tracking enabled
            </span>
          </div>

          {/* Ordered Items Rail */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--wg-text-secondary)]">
              Items in this Shipment ({order.items.length})
            </span>
            <div className="divide-y divide-[var(--wg-border-subtle)]">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {item.imageUrl && (
                      <div className="relative w-12 h-14 rounded-xl overflow-hidden bg-[var(--wg-bg-subtle)] shrink-0 border border-[var(--wg-border-subtle)]">
                        <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-serif text-sm font-medium text-[var(--wg-text-primary)]">
                        {item.title}
                      </h4>
                      <p className="text-xs text-[var(--wg-text-secondary)]">
                        Size: {item.size} · Color: {item.colorName} · Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[var(--wg-text-primary)]">
                    {formatINR(item.unitPriceCents * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-20 text-center text-xs text-[var(--wg-text-secondary)]">
          Loading order tracking portal...
        </div>
      }
    >
      <OrderTrackingInner />
    </Suspense>
  );
}
