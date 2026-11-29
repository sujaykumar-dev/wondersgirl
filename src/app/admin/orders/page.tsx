'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Truck, CheckCircle2, RotateCcw } from 'lucide-react';
import { AdminNavBar } from '@/components/admin/AdminNavBar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { formatINR } from '@/lib/formatters';
import type { MarketplaceOrder, ReturnRequestRecord } from '@/lib/marketplaceStore';

function AdminOrdersInner() {
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [returns, setReturns] = useState<ReturnRequestRecord[]>([]);
  const [trackingMap, setTrackingMap] = useState<
    Record<string, { courier: string; awb: string; status: string }>
  >({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    const res = await fetch('/api/admin/orders');
    const data = await res.json();
    if (data.success) {
      setOrders(data.orders || []);
      setReturns(data.returnRequests || []);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleUpdateOrder = async (order: MarketplaceOrder) => {
    const cfg = trackingMap[order.id] || {
      courier: order.courierName || 'Delhivery Express',
      awb: order.trackingNumber || '',
      status: order.status,
    };

    const res = await fetch('/api/admin/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: order.id,
        newStatus: cfg.status,
        courierName: cfg.courier,
        trackingNumber: cfg.awb,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(data.message);
      await loadOrders();
    }
  };

  const handleProcessReturn = async (
    requestId: string,
    decision: 'approved' | 'rejected' | 'refunded'
  ) => {
    const res = await fetch('/api/admin/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'process_return',
        requestId,
        decision,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(`Return request marked as ${decision}.`);
      await loadOrders();
    }
  };

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <AdminNavBar
          title="Order Fulfillment, Tracking & Refunds"
          subtitle="Manage all customer orders across every seller, update courier AWB tracking numbers, and approve 7-day returns/refunds."
        />

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Return & Refund Queue */}
        {returns.length > 0 && (
          <div className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-amber-300/60 dark:border-amber-800/60 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <RotateCcw className="w-4 h-4 text-amber-600" />
              <span>Customer Return &amp; Refund Requests ({returns.length})</span>
            </div>
            <div className="space-y-3">
              {returns.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold">{req.orderNumber}</span> · {req.userEmail}
                    <p className="text-[var(--wg-text-secondary)] mt-1">Reason: &ldquo;{req.reason}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-white dark:bg-stone-900 border border-[var(--wg-border-subtle)]">
                      {req.status}
                    </span>
                    {req.status === 'requested' && (
                      <>
                        <button
                          onClick={() => handleProcessReturn(req.id, 'refunded')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold"
                        >
                          Approve &amp; Refund
                        </button>
                        <button
                          onClick={() => handleProcessReturn(req.id, 'rejected')}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orders List */}
        <div className="space-y-4">
          {orders.map((ord) => {
            const state = trackingMap[ord.id] || {
              courier: ord.courierName || 'Delhivery Express',
              awb: ord.trackingNumber || '',
              status: ord.status,
            };

            return (
              <div
                key={ord.id}
                className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--wg-border-subtle)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold">{ord.orderNumber}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)]">
                        {ord.paymentGateway}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--wg-text-secondary)] mt-0.5">
                      {ord.customerName} ({ord.customerEmail}) · {ord.shippingAddress?.address},{' '}
                      {ord.shippingAddress?.city} - {ord.shippingAddress?.postalCode}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-base font-bold">
                      {formatINR(ord.totalCents)}
                    </div>
                    <div className="text-[11px] text-[var(--wg-text-muted)]">
                      {new Date(ord.createdAt).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Line Items */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ord.items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[var(--wg-bg-subtle)] text-xs flex items-center justify-between"
                    >
                      <div>
                        <strong className="block">{item.title}</strong>
                        <span className="text-[11px] text-[var(--wg-text-muted)]">
                          {item.colorName} / {item.size} × {item.quantity} · Seller: {item.vendorId}
                        </span>
                      </div>
                      <span className="font-mono font-semibold">
                        {formatINR(item.totalPriceCents)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Admin Fulfillment Override Controls */}
                <div className="pt-2 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
                  <select
                    value={state.status}
                    onChange={(e) =>
                      setTrackingMap((prev) => ({
                        ...prev,
                        [ord.id]: { ...state, status: e.target.value },
                      }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold"
                  >
                    <option value="pending">Pending / COD</option>
                    <option value="paid">Paid</option>
                    <option value="packed">Packed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="refunded">Refunded</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Courier (Delhivery / Bluedart)"
                    value={state.courier}
                    onChange={(e) =>
                      setTrackingMap((prev) => ({
                        ...prev,
                        [ord.id]: { ...state, courier: e.target.value },
                      }))
                    }
                    className="px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                  />

                  <input
                    type="text"
                    placeholder="Tracking / AWB Code"
                    value={state.awb}
                    onChange={(e) =>
                      setTrackingMap((prev) => ({
                        ...prev,
                        [ord.id]: { ...state, awb: e.target.value },
                      }))
                    }
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                  />

                  <button
                    onClick={() => handleUpdateOrder(ord)}
                    className="px-5 py-2 rounded-xl bg-[var(--wg-accent-sage)] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--wg-accent-sage-hover)]"
                  >
                    <Truck className="w-3.5 h-3.5" /> Update Order
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminAuthGate>
      {() => <AdminOrdersInner />}
    </AdminAuthGate>
  );
}
