'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Users,
  IndianRupee,
  ShieldCheck,
  ArrowRight,
  Clock,
  AlertTriangle,
  Package,
} from 'lucide-react';
import { AdminNavBar } from '@/components/admin/AdminNavBar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { formatINR } from '@/lib/formatters';
import type { MarketplaceOrder } from '@/lib/marketplaceStore';

interface DashboardMetrics {
  grossRevenuePaise: number;
  totalOrders: number;
  activeVendors: number;
  totalVendors: number;
  totalUsers: number;
  pendingApprovalsCount: number;
  lowStockCount: number;
  openReturnsCount: number;
}

function AdminOverviewInner() {
  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    fetch('/api/admin/orders')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setOrders(data.orders || []);
          setMetrics(data.metrics || null);
        }
      })
      .catch(() => {});
  }, []);

  const kpis = [
    {
      label: 'Total Gross Revenue',
      val: formatINR(metrics?.grossRevenuePaise || 0),
      sub: `${metrics?.totalOrders || 0} platform orders`,
      icon: IndianRupee,
      color: 'text-emerald-600 dark:text-emerald-400',
      href: '/admin/orders',
    },
    {
      label: 'Pending Product Approvals',
      val: `${metrics?.pendingApprovalsCount ?? 0} Items`,
      sub: `${metrics?.lowStockCount ?? 0} SKUs low on stock`,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400',
      href: '/admin/products',
    },
    {
      label: 'Verified Sellers & Users',
      val: `${metrics?.activeVendors ?? 0} Sellers`,
      sub: `${metrics?.totalUsers ?? 0} total registered users`,
      icon: Users,
      color: 'text-[var(--wg-accent-sage)]',
      href: '/admin/vendors',
    },
    {
      label: 'Open Return Requests',
      val: `${metrics?.openReturnsCount ?? 0} Open`,
      sub: 'Zero PHP vectors · RBAC Active',
      icon: metrics?.openReturnsCount ? AlertTriangle : ShieldCheck,
      color: metrics?.openReturnsCount ? 'text-rose-600' : 'text-emerald-600',
      href: '/admin/orders',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <AdminNavBar
          title="Store Administration & Analytics"
          subtitle="Live platform revenue, seller moderation queue, multi-vendor order splitting, and forensic security controls."
        />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm hover:border-[var(--wg-accent-sage)] transition-all space-y-3 block"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[var(--wg-text-muted)] font-medium">
                    {kpi.label}
                  </span>
                  <div className={`p-2 rounded-xl bg-[var(--wg-bg-subtle)] ${kpi.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-serif text-3xl text-[var(--wg-text-primary)] font-normal">
                  {kpi.val}
                </div>
                <div className="text-[11px] text-[var(--wg-text-secondary)] font-medium">
                  {kpi.sub}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Recent Orders & Platform Shortcuts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl font-medium">Recent Marketplace Orders</h3>
                <p className="text-xs text-[var(--wg-text-secondary)]">
                  Live checkout orders across all sellers and UPI/Card gateways.
                </p>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs text-[var(--wg-accent-sage)] font-semibold hover:underline flex items-center gap-1"
              >
                <span>Manage All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-mono font-bold text-[var(--wg-text-primary)]">
                      {ord.orderNumber}
                    </div>
                    <span className="text-[var(--wg-text-muted)]">
                      {ord.customerName} · {ord.shippingAddress?.city} ({ord.paymentGateway.toUpperCase()})
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-semibold">{formatINR(ord.totalCents)}</div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Admin Actions */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-5">
            <h3 className="font-serif text-xl font-medium">Quick Management Modules</h3>
            <div className="space-y-3 text-xs">
              {[
                {
                  title: 'Catalog, Categories & Approval Queue',
                  desc: 'Add products directly, approve seller submissions, feature items on homepage.',
                  href: '/admin/products',
                  icon: Package,
                },
                {
                  title: 'Sellers, Commissions & Payouts',
                  desc: 'Verify seller KYC, adjust commission %, and release IMPS/UPI settlements.',
                  href: '/admin/vendors',
                  icon: ShoppingBag,
                },
                {
                  title: 'Coupons & Store Shipping Rules',
                  desc: 'Create promo codes and configure free delivery thresholds (₹999).',
                  href: '/admin/coupons',
                  icon: IndianRupee,
                },
                {
                  title: 'Security & RBAC Audit Trail',
                  desc: 'Monitor cross-vendor blocks, role mutations, and threat logs.',
                  href: '/admin/security',
                  icon: ShieldCheck,
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.href}
                    href={card.href}
                    className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] hover:border-[var(--wg-accent-sage)] flex items-start gap-3 transition-all"
                  >
                    <Icon className="w-4 h-4 text-[var(--wg-accent-sage)] mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-[var(--wg-text-primary)] block">{card.title}</strong>
                      <span className="text-[var(--wg-text-muted)] text-[11px]">{card.desc}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminAuthGate>
      {() => <AdminOverviewInner />}
    </AdminAuthGate>
  );
}
