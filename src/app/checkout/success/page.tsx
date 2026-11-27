'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ShieldCheck,
  Truck,
  Leaf,
  Copy,
  Check,
  ArrowRight,
  Compass,
} from 'lucide-react';

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || 'WG-2026-78419';
  const totalParam = searchParams.get('total');
  const emailParam = searchParams.get('email') || 'patron@wondersgirl.com';

  const formattedTotal = totalParam ? `$${(parseInt(totalParam, 10) / 100).toFixed(2)}` : '$524.00';
  const [copied, setCopied] = useState(false);

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center space-y-8 animate-in fade-in duration-300">
      {/* Emblem & Checkmark */}
      <div className="w-20 h-20 mx-auto rounded-full bg-sage/10 text-sage flex items-center justify-center ring-8 ring-sage/5">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      {/* Main Heading */}
      <div className="space-y-2">
        <span className="text-xs uppercase tracking-widest font-semibold text-sage dark:text-sage-light">
          Sanctuary Allocation Confirmed
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-stone-900 dark:text-stone-50 font-normal tracking-tight">
          Thank you for cultivating intention.
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto">
          Your allocation from our small-batch harvest has been reserved. A confirmation manifest has been transmitted to <strong className="text-stone-900 dark:text-stone-200">{decodeURIComponent(emailParam)}</strong>.
        </p>
      </div>

      {/* Order Number Badge */}
      <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-sand-100/90 dark:bg-stone-900/90 border border-stone-200/80 dark:border-stone-800 text-sm">
        <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
          Order Reference:
        </span>
        <strong className="font-mono text-stone-900 dark:text-stone-100 text-base">
          {orderNumber}
        </strong>
        <button
          type="button"
          onClick={handleCopyOrderNumber}
          className="p-1 rounded-md text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
          aria-label="Copy order number"
        >
          {copied ? <Check className="w-4 h-4 text-sage" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      {/* Terroir Certificate of Authenticity Card (CHK-05) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-sand-50 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 text-left space-y-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sage" />
            <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
              Terroir Certificate of Authenticity
            </h3>
          </div>
          <span className="text-xs uppercase tracking-widest font-semibold text-sage dark:text-sage-light">
            Harvest Batch #04
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600 dark:text-stone-300">
          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              100% Ahimsa Peace Silk
            </span>
            <p className="text-stone-500">
              Non-violent cruelty-free sericulture. GOTS Organic Audit Trail certified (CU829471).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              Living Botanical Chemistry
            </span>
            <p className="text-stone-500">
              Hand-dyed with wild French lavender and indigo leaves. Sun-cured on Provence drying meadows.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              Carbon-Neutral Ground & Air
            </span>
            <p className="text-stone-500">
              100% logistics emissions offset via Gold Standard certified reforestation reserves.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              Estimated Delivery
            </span>
            <p className="text-stone-500">
              3–5 business days. Solar-cured packing at our Aix-en-Provence atelier commences immediately.
            </p>
          </div>
        </div>

        {/* Total & Summary Row */}
        <div className="flex items-center justify-between pt-4 border-t border-stone-200/80 dark:border-stone-800 text-sm">
          <span className="font-semibold text-stone-700 dark:text-stone-300">
            Total Authorized Amount:
          </span>
          <span className="font-bold text-xl text-stone-900 dark:text-stone-100">
            {formattedTotal}
          </span>
        </div>
      </div>

      {/* Navigation Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link
          href="/"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-sage dark:hover:bg-sage-light dark:hover:text-stone-900 transition-all shadow-md"
        >
          <span>Return to Botanical Sanctuary</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/story"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-xs tracking-wider uppercase bg-sand-100 dark:bg-stone-900 text-stone-800 dark:text-stone-200 border border-stone-200/80 dark:border-stone-800 hover:border-sage transition-all"
        >
          <Compass className="w-4 h-4 text-sage" />
          <span>Read Provence Terroir Story</span>
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <span className="w-6 h-6 border-2 border-sage border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
