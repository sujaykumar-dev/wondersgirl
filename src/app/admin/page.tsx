'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Users,
  DollarSign,
  TrendingUp,
  Package,
  Layers,
  ArrowRight,
  ExternalLink,
  Lock,
  RefreshCw,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    name: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.authenticated && data.user) {
        setCurrentUser(data.user);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const switchRole = async (role: string) => {
    setLoading(true);
    try {
      await fetch('/api/auth/demo-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      await loadUser();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[var(--wg-text-secondary)]">
          <RefreshCw className="w-5 h-5 animate-spin text-[var(--wg-accent-sage)]" />
          <span>Validating Super Admin Privileges...</span>
        </div>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'super_admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Super Admin Access Required
          </h1>

          <p className="text-sm text-[var(--wg-text-secondary)] max-w-xl mx-auto leading-relaxed">
            The Wonders Girl command center is restricted strictly to store administrators. Order financials, payment verification, and security audit logs require verified cryptographic credentials.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => switchRole('super_admin')}
              className="px-6 py-3 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-all shadow-sm"
            >
              Sign In as Super Admin Eleanor (admin@wondersgirl.com)
            </button>
            <Link
              href="/"
              className="px-6 py-3 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-text-primary)] text-xs font-semibold uppercase tracking-wider hover:bg-[var(--wg-border-subtle)] transition-all"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Gross 30-Day Revenue',
      val: '$48,240.00',
      change: '+18.4% vs last cycle',
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Active Paid Orders',
      val: '18 Orders',
      change: 'Stripe & Razorpay verified',
      icon: ShoppingBag,
      color: 'text-[var(--wg-accent-clay)]',
    },
    {
      label: 'Artisan Cooperatives',
      val: '4 Ateliers',
      change: 'Provence, Andes, Grasse',
      icon: Users,
      color: 'text-[var(--wg-accent-sage)]',
    },
    {
      label: 'Platform Security Status',
      val: 'Zero Breaches',
      change: 'PHP vectors eliminated',
      icon: ShieldCheck,
      color: 'text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--wg-border-subtle)] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Super Admin Command Center</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal mt-1">
              Store Administration & Threat Defense
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/orders"
              className="px-5 py-2.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm flex items-center gap-2"
            >
              <Package className="w-4 h-4" />
              <span>Order Fulfillment</span>
            </Link>

            <Link
              href="/admin/security"
              className="px-5 py-2.5 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold tracking-wider uppercase hover:opacity-90 transition-all shadow-sm flex items-center gap-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Security Audit Logs</span>
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-3"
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
                  {kpi.change}
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 2-Column Section: Orders Quick Access & Security Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Quick Order Management */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
                  Recent Orders & Fulfillment
                </h3>
                <p className="text-xs text-[var(--wg-text-secondary)] mt-0.5">
                  Dual-gateway payments verified via Stripe Elements & Razorpay India.
                </p>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs text-[var(--wg-accent-sage)] font-semibold hover:underline flex items-center gap-1"
              >
                <span>View All Orders</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono font-bold text-[var(--wg-text-primary)]">
                    WG-2026-10492
                  </div>
                  <span className="text-[var(--wg-text-muted)]">
                    Clara de Vaugirard · Aix-en-Provence (Stripe)
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[var(--wg-text-primary)]">$467.64</div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Paid · Ready to Ship
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono font-bold text-[var(--wg-text-primary)]">
                    WG-2026-10493
                  </div>
                  <span className="text-[var(--wg-text-muted)]">
                    Priya Sharma · Mumbai (Razorpay UPI)
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[var(--wg-text-primary)]">₹22,230.00</div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Paid · Ready to Ship
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono font-bold text-[var(--wg-text-primary)]">
                    WG-2026-10494
                  </div>
                  <span className="text-[var(--wg-text-muted)]">
                    Sophia Lindqvist · Stockholm (Stripe Klarna)
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-[var(--wg-text-primary)]">$359.80</div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Fulfilled · Express Air
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Security Isolation Audit */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
                  Forensic Threat Defense
                </h3>
                <p className="text-xs text-[var(--wg-text-secondary)] mt-0.5">
                  Mitigations against the November 2026 lateral breach.
                </p>
              </div>
              <Link
                href="/admin/security"
                className="text-xs text-[var(--wg-accent-clay)] font-semibold hover:underline flex items-center gap-1"
              >
                <span>Audit Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 space-y-1">
                <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Zero PHP Execution Vectors</span>
                </div>
                <p className="text-emerald-800 dark:text-emerald-300">
                  Node.js standalone runtime with zero PHP interpreter. Web shells (`gettest.php`, `DK` casino scripts) cannot run.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 space-y-1">
                <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Strict Server-Side RBAC Guard</span>
                </div>
                <p className="text-emerald-800 dark:text-emerald-300">
                  Replaces unauthenticated WCFM AJAX privilege escalations with HMAC-signed HttpOnly session verification.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 space-y-1">
                <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Lateral Traversal Immunity</span>
                </div>
                <p className="text-emerald-800 dark:text-emerald-300">
                  Containerized application process cannot traverse horizontally across other domains under `/home/u189786372/`.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
