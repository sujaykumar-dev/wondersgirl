import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AccountNav } from '@/components/account/AccountNav';
import { WondersCircleWidget } from '@/components/account/WondersCircleWidget';
import { SavedAddressesSection } from '@/components/account/SavedAddressesSection';
import { getCustomerOrdersList } from '@/lib/marketplaceStore';
import { formatINR } from '@/lib/formatters';
import { Package, MapPin, Sparkles, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Account — Wonders Girl',
  description: 'Your Wonders Girl account, order history, and Wonders Circle rewards.',
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  // If unauthenticated, redirect to login
  if (!user) {
    redirect('/account/login');
  }

  const orders = getCustomerOrdersList(user.email);
  const latestOrder = orders[0] || null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10 pb-6 border-b border-stone-200/80 dark:border-stone-800/80">
        <span className="text-[10px] tracking-[0.25em] uppercase text-stone-500 dark:text-stone-400 font-medium block mb-1">
          Customer Account
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 font-normal">
          Welcome, {user.name}
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-sans max-w-2xl leading-relaxed">
          Manage your orders, track shipments across India, and explore your exclusive Wonders Circle reward points.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Navigation Sidebar */}
        <AccountNav user={user} />

        {/* Main Content Area */}
        <div className="flex-1 w-full space-y-8">
          {/* Admin / Seller Fast Access Callout */}
          {user.role === 'super_admin' && (
            <div className="p-4 sm:p-5 bg-purple-500/10 border border-purple-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-purple-900 dark:text-purple-200">
                    Super Admin Privileges Active
                  </p>
                  <p className="text-[11px] text-purple-700 dark:text-purple-300">
                    You have full access to platform analytics, catalog moderation, vendor payouts, and audit logs.
                  </p>
                </div>
              </div>
              <Link
                href="/admin"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 shadow-sm"
              >
                <span>Admin Command Center</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {user.role === 'artisan_vendor' && (
            <div className="p-4 sm:p-5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                    Artisan Seller Hub Active
                  </p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    Manage your handcrafted product listings, incoming customer orders, and payout balances.
                  </p>
                </div>
              </div>
              <Link
                href="/artisan"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 shadow-sm"
              >
                <span>Open Seller Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Reward Points
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                {user.loyaltyPoints} <span className="text-xs font-sans text-stone-400 font-light">pts</span>
              </p>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 mt-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {user.loyaltyTier}
              </span>
            </div>

            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Total Orders
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                {orders.length} <span className="text-xs font-sans text-stone-400 font-light">orders</span>
              </p>
              <span className="text-[11px] text-sage-700 dark:text-sage-400 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verified Quality
              </span>
            </div>

            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Saved Delivery
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                Bengaluru
              </p>
              <span className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Default Address
              </span>
            </div>

            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Shipping
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                Free
              </p>
              <span className="text-[11px] text-sage-700 dark:text-sage-400 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Orders Above ₹999
              </span>
            </div>
          </div>

          {/* Tier Status & Privileges */}
          <WondersCircleWidget currentTier={user.loyaltyTier} currentPoints={user.loyaltyPoints} />

          {/* Recent Orders Overview */}
          <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-stone-800/80">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-stone-500" />
                <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                  Latest Order
                </h3>
              </div>
              <Link
                href="/account/orders"
                className="text-xs text-sage-800 dark:text-sage-400 hover:underline font-medium inline-flex items-center gap-1"
              >
                View All Orders <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              {latestOrder ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-20 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden shrink-0 border border-stone-300/60 dark:border-stone-700/60">
                      <Image
                        src={
                          latestOrder.items[0]?.imageUrl ||
                          'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=600&auto=format&fit=crop'
                        }
                        alt={latestOrder.items[0]?.title || 'Order'}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
                        {latestOrder.items[0]?.title || latestOrder.orderNumber}
                        {latestOrder.items.length > 1 ? ` + ${latestOrder.items.length - 1} more` : ''}
                      </h4>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 font-sans">
                        {latestOrder.orderNumber} · Status: <strong className="uppercase">{latestOrder.status}</strong>
                      </p>
                      <p className="text-xs font-mono font-semibold text-stone-800 dark:text-stone-200 mt-1">
                        Total Paid: {formatINR(latestOrder.totalCents)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-white dark:bg-[#121613] rounded-xl border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 max-w-sm">
                    <div className="flex items-center gap-2 text-stone-900 dark:text-stone-200 font-medium mb-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-sage-600 dark:text-sage-400" />
                      <span>Doorstep Courier Delivery</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      {latestOrder.trackingNumber
                        ? `Dispatched via ${latestOrder.courierName || 'Delhivery'} · Tracking: ${latestOrder.trackingNumber}`
                        : `Order ${latestOrder.status}. Delivery updates will appear here once dispatched.`}
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-xs text-stone-500">
                  No orders placed yet.{' '}
                  <Link href="/collections/all" className="text-[var(--wg-accent-sage)] underline">
                    Start shopping
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Saved Delivery Addresses CRUD */}
          <SavedAddressesSection defaultName={user.name} />
        </div>
      </div>
    </div>
  );
}
