'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { formatINR } from '@/lib/formatters';
import type { MarketplaceOrder, ReturnRequestRecord } from '@/lib/marketplaceStore';

export function CustomerOrdersClient() {
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [returns, setReturns] = useState<ReturnRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [returnModalOrder, setReturnModalOrder] = useState<MarketplaceOrder | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/account/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
        setReturns(data.returnRequests || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCancelOrder = async (order: MarketplaceOrder) => {
    setFeedback(null);
    const res = await fetch('/api/account/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel', orderId: order.id }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setFeedback({ type: 'success', text: `Order ${order.orderNumber} cancelled.` });
      await loadOrders();
    } else {
      setFeedback({ type: 'error', text: data.error || 'Could not cancel order.' });
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModalOrder) return;
    setFeedback(null);
    const res = await fetch('/api/account/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'request_return',
        orderId: returnModalOrder.id,
        reason: returnReason,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setReturnModalOrder(null);
      setReturnReason('');
      setFeedback({
        type: 'success',
        text: `7-day return request submitted for ${returnModalOrder.orderNumber}.`,
      });
      await loadOrders();
    } else {
      setFeedback({ type: 'error', text: data.error || 'Failed to submit return request.' });
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center text-xs text-[var(--wg-text-secondary)]">
        Loading your order history...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-900 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 space-y-4">
          <ShoppingBag className="w-10 h-10 text-stone-400 mx-auto" />
          <h3 className="font-serif text-2xl">No orders found yet</h3>
          <p className="text-xs text-stone-500">
            Explore our pure silk dresses, knitwear, and organic skincare to place your first order.
          </p>
          <Link
            href="/collections/all"
            className="inline-block px-6 py-3 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Shop Now
          </Link>
        </div>
      ) : (
        orders.map((order) => {
          const isDelivered = order.status === 'delivered' || order.status === 'fulfilled';
          const isCancelled = order.status === 'cancelled' || order.status === 'refunded';
          const canCancel = order.status === 'pending' || order.status === 'paid' || order.status === 'packed';
          const existingReturn = returns.find((r) => r.orderId === order.id);

          return (
            <div
              key={order.id}
              className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl overflow-hidden shadow-sm"
            >
              {/* Header */}
              <div className="bg-stone-100/80 dark:bg-stone-900/60 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800/80 text-xs">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-stone-500 block">
                      Order Number
                    </span>
                    <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                      {order.orderNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-stone-500 block">
                      Date Placed
                    </span>
                    <span className="text-stone-700 dark:text-stone-300">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-stone-500 block">
                      Total Paid
                    </span>
                    <span className="font-mono font-semibold text-stone-900 dark:text-stone-100">
                      {formatINR(order.totalCents)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-stone-500 block">
                      Payment
                    </span>
                    <span className="text-stone-700 dark:text-stone-300 uppercase">
                      {order.paymentGateway}
                    </span>
                  </div>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase ${
                    isDelivered
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : isCancelled
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {isDelivered ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : isCancelled ? (
                    <XCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>{order.status}</span>
                </div>
              </div>

              {/* Line Items */}
              <div className="p-6 divide-y divide-stone-200/80 dark:divide-stone-800/80">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-20 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden shrink-0 border border-stone-300/60 dark:border-stone-700/60">
                        <Image
                          src={
                            item.imageUrl ||
                            'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80'
                          }
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
                          {item.title}
                        </h4>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                          {item.colorName} / {item.size} · Qty: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-semibold text-stone-900 dark:text-stone-100">
                      {formatINR(item.totalPriceCents)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer: Tracking + Self-Service Cancel / Return */}
              <div className="bg-stone-100/50 dark:bg-stone-900/30 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/80 dark:border-stone-800/80 text-xs">
                <div className="flex items-center gap-2 text-stone-600 dark:text-stone-400">
                  <Truck className="w-4 h-4 text-sage-600" />
                  {order.trackingNumber ? (
                    <span>
                      Shipped via <strong>{order.courierName || 'Delhivery'}</strong> · AWB:{' '}
                      <span className="font-mono text-stone-900 dark:text-stone-200">
                        {order.trackingNumber}
                      </span>
                    </span>
                  ) : (
                    <span>Standard Delivery across India</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {canCancel && (
                    <button
                      onClick={() => handleCancelOrder(order)}
                      className="px-3.5 py-1.5 rounded-lg border border-rose-300 text-rose-700 dark:border-rose-800 dark:text-rose-300 text-[11px] font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      Cancel Order
                    </button>
                  )}
                  {isDelivered && !existingReturn && (
                    <button
                      onClick={() => setReturnModalOrder(order)}
                      className="px-3.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-[11px] font-semibold inline-flex items-center gap-1 hover:border-[var(--wg-accent-sage)]"
                    >
                      <RotateCcw className="w-3 h-3" /> Request 7-Day Return
                    </button>
                  )}
                  {existingReturn && (
                    <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      Return Status: {existingReturn.status.toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Return Modal */}
      {returnModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitReturn}
            className="w-full max-w-md p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-4 shadow-2xl"
          >
            <h3 className="font-serif text-xl">
              Request 7-Day Return ({returnModalOrder.orderNumber})
            </h3>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              Tell us why you want to exchange or return this order. Free doorstep pickup will be arranged.
            </p>
            <textarea
              required
              rows={3}
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="e.g. Size exchange needed, fit is slightly loose..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReturnModalOrder(null)}
                className="px-4 py-2 rounded-full text-xs text-[var(--wg-text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase"
              >
                Submit Return Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
