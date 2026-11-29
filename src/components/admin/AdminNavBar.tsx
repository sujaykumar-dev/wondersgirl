'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Store,
  Users,
  TicketPercent,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';

const ADMIN_TABS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Catalog & Approvals', icon: Package },
  { href: '/admin/orders', label: 'Orders & Returns', icon: ShoppingBag },
  { href: '/admin/vendors', label: 'Sellers & Payouts', icon: Store },
  { href: '/admin/users', label: 'Users & Roles', icon: Users },
  { href: '/admin/coupons', label: 'Coupons & Settings', icon: TicketPercent },
  { href: '/admin/security', label: 'Security Logs', icon: ShieldAlert },
];

export function AdminNavBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--wg-border-subtle)] pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Super Admin Command Center</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal mt-1">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-[var(--wg-text-secondary)] mt-1">{subtitle}</p>
          )}
        </div>
        <Link
          href="/artisan"
          className="px-4 py-2 rounded-full bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs font-medium hover:border-[var(--wg-accent-sage)] transition-colors"
        >
          Open Seller Hub ↗
        </Link>
      </div>

      <nav className="flex flex-wrap gap-2">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                active
                  ? 'bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] shadow-xs'
                  : 'bg-[var(--wg-bg-surface)] text-[var(--wg-text-secondary)] border border-[var(--wg-border-subtle)] hover:text-[var(--wg-text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
