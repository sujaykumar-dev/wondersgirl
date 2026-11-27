import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AccountNav } from '@/components/account/AccountNav';
import { WondersCircleWidget } from '@/components/account/WondersCircleWidget';
import { Package, MapPin, Sparkles, ArrowRight, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Patron Sanctuary Account — Wonders Girl',
  description: 'Your Wonders Girl patron account, order history, and VIP Wonders Circle privileges.',
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  // If unauthenticated, redirect to login
  if (!user) {
    redirect('/account/login');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Editorial Header */}
      <div className="mb-10 pb-6 border-b border-stone-200/80 dark:border-stone-800/80">
        <span className="text-[10px] tracking-[0.25em] uppercase text-stone-500 dark:text-stone-400 font-medium block mb-1">
          Patron Sanctum
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 font-normal">
          Bienvenue, {user.name}
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 font-sans max-w-2xl leading-relaxed">
          Manage your mindful allocations, track carbon-neutral terroir shipments, and explore your exclusive Wonders Circle privileges.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Navigation Sidebar */}
        <AccountNav user={user} />

        {/* Main Content Area */}
        <div className="flex-1 w-full space-y-8">
          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Loyalty Points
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
                Sanctuary Orders
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                2 <span className="text-xs font-sans text-stone-400 font-light">allocations</span>
              </p>
              <span className="text-[11px] text-sage-700 dark:text-sage-400 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 100% GOTS Verified
              </span>
            </div>

            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Carbon Offset
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                3.4 <span className="text-xs font-sans text-stone-400 font-light">kg CO₂</span>
              </p>
              <span className="text-[11px] text-stone-500 dark:text-stone-400 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Gold Standard
              </span>
            </div>

            <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 p-5 rounded-2xl backdrop-blur-md">
              <span className="text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 font-medium block">
                Active Privileges
              </span>
              <p className="font-serif text-2xl text-stone-900 dark:text-stone-100 mt-1 font-normal">
                5 <span className="text-xs font-sans text-stone-400 font-light">unlocked</span>
              </p>
              <span className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                Early Drop Access
              </span>
            </div>
          </div>

          {/* VIP Wonders Circle Loyalty Widget */}
          <div id="loyalty">
            <WondersCircleWidget
              currentTier={user.loyaltyTier}
              currentPoints={user.loyaltyPoints}
            />
          </div>

          {/* Recent Order Preview Card */}
          <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-stone-200/80 dark:border-stone-800/80 gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 block mb-0.5">
                  Latest Harvest Allocation
                </span>
                <div className="flex items-center gap-3">
                  <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                    WG-2026-69371
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" /> Atelier Packing
                  </span>
                </div>
              </div>
              <Link
                href="/account/orders"
                className="text-xs text-sage-800 dark:text-sage-400 hover:underline font-medium inline-flex items-center gap-1"
              >
                View Full Timeline <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-20 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden shrink-0 border border-stone-300/60 dark:border-stone-700/60">
                  <Image
                    src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=600&auto=format&fit=crop"
                    alt="Riviera Peace Silk Kimono Robe"
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
                    Riviera Peace Silk Kimono Robe (x2) & Silk Wash
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 font-sans">
                    Wild Sage · Size XS · Solar Cured in Provence
                  </p>
                  <p className="text-xs font-serif text-stone-800 dark:text-stone-200 mt-1">
                    Total Authorized: $565.92
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-white dark:bg-[#121613] rounded-xl border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 max-w-sm">
                <div className="flex items-center gap-2 text-stone-900 dark:text-stone-200 font-medium mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-sage-600 dark:text-sage-400" />
                  <span>Carbon-Neutral Maritime/Ground Logistics</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Solar packaging completed at Aix-en-Provence atelier. Estimated courier handover within 24 hours.
                </p>
              </div>
            </div>
          </div>

          {/* Saved Dispatch Destination */}
          <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-stone-800/80">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-stone-500" />
                <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                  Primary Dispatch Destination
                </h3>
              </div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-sage-700 dark:text-sage-400 bg-sage-50 dark:bg-sage-950/40 border border-sage-200 dark:border-sage-800 px-2.5 py-0.5 rounded-full">
                Default
              </span>
            </div>

            <div className="pt-4 text-xs text-stone-700 dark:text-stone-300 font-sans space-y-1 leading-relaxed">
              <p className="font-medium text-stone-900 dark:text-stone-100">{user.name}</p>
              <p>Pavillon 4B, 42 Rue des Lavandes</p>
              <p>Aix-en-Provence, 13100, France</p>
              <p className="text-stone-500 pt-1">Coordination Phone: +33 4 42 12 34 56</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
