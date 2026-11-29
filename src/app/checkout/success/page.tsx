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
  Package,
} from 'lucide-react';
import { formatINR } from '../../../lib/formatters';

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || 'WG-2026-78419';
  const totalParam = searchParams.get('total');
  const emailParam = searchParams.get('email') || 'customer@example.com';

  const formattedTotal = totalParam ? formatINR(parseInt(totalParam, 10)) : '₹3,499';
  const [copied, setCopied] = useState(false);

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center space-y-8 animate-in fade-in duration-300">
      {/* Checkmark */}
      <div className="w-20 h-20 mx-auto rounded-full bg-sage/10 text-sage flex items-center justify-center ring-8 ring-sage/5">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      {/* Main Heading */}
      <div className="space-y-2">
        <span className="text-xs uppercase tracking-widest font-semibold text-sage dark:text-sage-light">
          Order Confirmed
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-stone-900 dark:text-stone-50 font-normal tracking-tight">
          Thank you for your order!
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto">
          We have received your order and are preparing it for dispatch. A confirmation message and receipt have been sent to{' '}
          <strong className="text-stone-900 dark:text-stone-200">{decodeURIComponent(emailParam)}</strong>.
        </p>
      </div>

      {/* Order Number Badge */}
      <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-sand-100/90 dark:bg-stone-900/90 border border-stone-200/80 dark:border-stone-800 text-sm">
        <span className="text-xs text-stone-500 uppercase tracking-wider font-semibold">
          Order ID:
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

      {/* Order Details Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-sand-50 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800 text-left space-y-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sage" />
            <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
              Quality &amp; Authenticity Guarantee
            </h3>
          </div>
          <span className="text-xs uppercase tracking-widest font-semibold text-sage dark:text-sage-light">
            Verified Quality
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600 dark:text-stone-300">
          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              100% Pure Mulberry Silk
            </span>
            <p className="text-stone-500">
              Certified pure fabric tailored with non-toxic, skin-friendly natural colors.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              Doorstep Delivery
            </span>
            <p className="text-stone-500">
              Estimated delivery in 3–5 business days. Real-time SMS tracking updates will be sent to your mobile.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              Total Amount Paid
            </span>
            <p className="text-stone-900 dark:text-stone-100 font-mono text-sm font-semibold">
              {formattedTotal}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-sand-100/60 dark:bg-stone-950/40 border border-stone-200/50 dark:border-stone-800/60 space-y-1">
            <span className="font-semibold text-stone-900 dark:text-stone-100 block">
              7-Day Easy Returns
            </span>
            <p className="text-stone-500">
              Need a size exchange? Request a doorstep exchange directly through your account.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link
          href="/account/orders"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-semibold tracking-wider uppercase hover:bg-sage dark:hover:bg-sage-light transition-all shadow-md"
        >
          <Package className="w-4 h-4" />
          <span>View My Orders</span>
        </Link>
        <Link
          href="/collections/all"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-sand-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-stone-800 dark:text-stone-200 text-sm font-semibold tracking-wider uppercase hover:border-sage transition-all"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian text-stone-900 dark:text-stone-100 py-12">
      <Suspense
        fallback={
          <div className="py-24 text-center text-sm font-serif">
            Loading order details...
          </div>
        }
      >
        <OrderConfirmationContent />
      </Suspense>
    </div>
  );
}
