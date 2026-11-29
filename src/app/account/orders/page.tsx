import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AccountNav } from '@/components/account/AccountNav';
import { CustomerOrdersClient } from '@/components/account/CustomerOrdersClient';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Orders — Wonders Girl',
  description: 'View your order history, delivery tracking status, cancellations, and 7-day return requests.',
};

export default async function PatronOrdersPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/account/login');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10 pb-6 border-b border-stone-200/80 dark:border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-stone-500 text-xs mb-1">
            <Link href="/account" className="hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> My Account
            </Link>
            <span>/</span>
            <span>Orders</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 font-normal">
            My Orders &amp; Delivery Tracking
          </h1>
          <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 font-sans">
            Track shipments, cancel unshipped orders, or request a free 7-day return &amp; exchange.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <AccountNav user={user} />
        <div className="flex-1 w-full">
          <CustomerOrdersClient />
        </div>
      </div>
    </div>
  );
}
