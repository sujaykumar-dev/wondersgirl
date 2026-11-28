'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  CheckCircle2,
  Clock,
  CreditCard,
  QrCode,
  ShieldCheck,
  RefreshCw,
  Search,
  ArrowLeft,
  Truck,
  ExternalLink,
} from 'lucide-react';

interface OrderItem {
  id: string;
  title: string;
  sku: string;
  size: string;
  colorName: string;
  unitPriceCents: number;
  quantity: number;
  totalPriceCents: number;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  shippingAddressJson: string;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  status: 'pending' | 'paid' | 'fulfilled' | 'cancelled';
  paymentGateway: 'stripe' | 'razorpay';
  paymentIntentId?: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      if (data.success && data.orders) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as any } : o))
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Navigation Breadcrumb & Title */}
        <div className="space-y-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Command Center</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--wg-border-subtle)] pb-6">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
                Order Fulfillment Engine
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                Patron Orders & Payment Signatures
              </h1>
            </div>

            <button
              onClick={fetchOrders}
              className="px-4 py-2 rounded-full bg-[var(--wg-bg-subtle)] hover:bg-[var(--wg-border-subtle)] text-xs font-medium text-[var(--wg-text-primary)] transition-colors flex items-center gap-1.5 self-start sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Records</span>
            </button>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="p-4 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--wg-text-muted)]" />
            <input
              type="text"
              placeholder="Search by order #, name, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)] placeholder-[var(--wg-text-muted)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {['all', 'paid', 'fulfilled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterStatus === status
                    ? 'bg-[var(--wg-accent-sage)] text-white'
                    : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--wg-border-subtle)] bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)] uppercase tracking-wider text-[10px]">
                  <th className="py-4 px-6 font-semibold">Order #</th>
                  <th className="py-4 px-6 font-semibold">Customer & Destination</th>
                  <th className="py-4 px-6 font-semibold">Payment Gateway</th>
                  <th className="py-4 px-6 font-semibold">Total Amount</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--wg-border-subtle)]">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[var(--wg-text-muted)]">
                      No orders found matching current criteria.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    let parsedAddress: any = {};
                    try {
                      parsedAddress = JSON.parse(order.shippingAddressJson || '{}');
                    } catch {
                      parsedAddress = {};
                    }

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-[var(--wg-bg-subtle)]/50 transition-colors"
                      >
                        <td className="py-4 px-6">
                          <span className="font-mono font-bold text-[var(--wg-text-primary)] block">
                            {order.orderNumber}
                          </span>
                          <span className="text-[10px] text-[var(--wg-text-muted)] font-mono">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </td>

                        <td className="py-4 px-6">
                          <span className="font-medium text-[var(--wg-text-primary)] block">
                            {order.customerName}
                          </span>
                          <span className="text-[11px] text-[var(--wg-text-muted)] block">
                            {order.customerEmail}
                          </span>
                          <span className="text-[10px] text-[var(--wg-text-secondary)] block">
                            {parsedAddress.city}, {parsedAddress.country}
                          </span>
                        </td>

                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1.5">
                            {order.paymentGateway === 'razorpay' ? (
                              <QrCode className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <CreditCard className="w-3.5 h-3.5 text-[var(--wg-accent-clay)]" />
                            )}
                            <span className="font-semibold capitalize text-[var(--wg-text-primary)]">
                              {order.paymentGateway === 'razorpay' ? 'Razorpay (UPI)' : 'Stripe Elements'}
                            </span>
                          </div>
                          <span className="text-[9px] font-mono text-[var(--wg-text-muted)] block truncate max-w-[140px] mt-0.5">
                            {order.paymentIntentId || 'pi_verified'}
                          </span>
                        </td>

                        <td className="py-4 px-6">
                          <span className="font-serif text-sm font-semibold text-[var(--wg-text-primary)] block">
                            ${(order.totalCents / 100).toFixed(2)}
                          </span>
                          {order.paymentGateway === 'razorpay' && (
                            <span className="text-[10px] text-[var(--wg-text-muted)] font-mono">
                              ₹{((order.totalCents * 83) / 100).toLocaleString('en-IN')}
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-6">
                          {order.status === 'fulfilled' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Fulfilled</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              <Clock className="w-3 h-3" />
                              <span>Paid · Ready to Ship</span>
                            </span>
                          )}
                        </td>

                        <td className="py-4 px-6 text-right">
                          {order.status === 'paid' ? (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleUpdateStatus(order.id, 'fulfilled')}
                              className="px-3.5 py-1.5 rounded-full bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-[11px] font-semibold uppercase tracking-wider transition-all shadow-xs inline-flex items-center gap-1.5"
                            >
                              <Truck className="w-3 h-3" />
                              <span>{updatingId === order.id ? 'Updating...' : 'Dispatch'}</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-[var(--wg-text-muted)] font-mono">
                              Completed
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
