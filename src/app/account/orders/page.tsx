import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AccountNav } from '@/components/account/AccountNav';
import { Package, ShieldCheck, Clock, CheckCircle2, Download, RefreshCw, Star, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Order History & Allocations — Wonders Girl',
  description: 'View your mindful harvest orders, tracking status, and terroir certificates.',
};

export default async function OrdersPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/account/login');
  }

  const mockOrders = [
    {
      id: 'ord_wg_69371',
      orderNumber: 'WG-2026-69371',
      date: 'November 27, 2026',
      status: 'packing',
      statusLabel: 'Atelier Solar Packing',
      totalCents: 56592,
      shippingMethod: 'Complimentary Carbon-Neutral Ground',
      trackingCode: 'WG-FR-8492048',
      gateway: 'Stripe International · Visa •••• 4242',
      items: [
        {
          title: 'Riviera Peace Silk Kimono Robe',
          variant: 'Wild Sage / XS',
          quantity: 2,
          priceCents: 24800,
          image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=600&auto=format&fit=crop',
        },
        {
          title: 'Botanical Silk pH Wash',
          variant: 'Living Lavender / 250ml',
          quantity: 1,
          priceCents: 2800,
          image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop',
        },
      ],
    },
    {
      id: 'ord_wg_41982',
      orderNumber: 'WG-2026-41982',
      date: 'October 14, 2026',
      status: 'delivered',
      statusLabel: 'Delivered · Cultivated',
      totalCents: 41040,
      shippingMethod: 'Complimentary Carbon-Neutral Ground',
      trackingCode: 'WG-FR-7182910',
      gateway: 'Stripe International · Apple Pay',
      items: [
        {
          title: 'Ahimsa Peace Silk Slip Dress',
          variant: 'Champagne Ochre / S',
          quantity: 1,
          priceCents: 38000,
          image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=600&auto=format&fit=crop',
        },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-10 pb-6 border-b border-stone-200/80 dark:border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-stone-500 text-xs mb-1">
            <Link href="/account" className="hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Patron Sanctum
            </Link>
            <span>/</span>
            <span>Harvest Allocations</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 font-normal">
            Order & Allocation History
          </h1>
          <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 font-sans">
            Every garment is numbered and registered with our Provence Terroir & GOTS organic chain of custody.
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Navigation Sidebar */}
        <AccountNav user={user} />

        {/* Orders Listing */}
        <div className="flex-1 w-full space-y-6">
          {mockOrders.map((order) => {
            const isDelivered = order.status === 'delivered';
            return (
              <div
                key={order.id}
                className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-sm space-y-6"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-stone-200/80 dark:border-stone-800/80">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100 font-normal">
                        {order.orderNumber}
                      </h3>
                      {isDelivered ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> {order.statusLabel}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 px-2.5 py-0.5 rounded-full">
                          <Clock className="w-3 h-3" /> {order.statusLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 font-sans">
                      Allocated on {order.date} · Tracking Code: <strong className="font-mono text-stone-700 dark:text-stone-300">{order.trackingCode}</strong>
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-stone-500 dark:text-stone-400 uppercase tracking-wider block font-sans">
                      Authorized Amount
                    </span>
                    <span className="font-serif text-2xl text-stone-900 dark:text-stone-100 font-light">
                      ${(order.totalCents / 100).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 py-2">
                      <div className="flex items-center gap-4">
                        <div className="relative w-16 h-20 bg-stone-200 dark:bg-stone-800 rounded-lg overflow-hidden shrink-0 border border-stone-300/60 dark:border-stone-700/60">
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-stone-900 dark:text-stone-100">
                            {item.title}
                          </h4>
                          <p className="text-xs text-stone-500 dark:text-stone-400 font-sans mt-0.5">
                            {item.variant} · Qty: {item.quantity}
                          </p>
                          <span className="text-[11px] text-sage-700 dark:text-sage-400 font-medium">
                            GOTS Organic Certified Sericulture
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-serif text-sm text-stone-900 dark:text-stone-100">
                          ${((item.priceCents * item.quantity) / 100).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Logistics & Provenance Summary */}
                <div className="p-4 bg-white dark:bg-[#121613] rounded-xl border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2.5 text-stone-600 dark:text-stone-400">
                    <ShieldCheck className="w-4 h-4 text-sage-600 dark:text-sage-400 shrink-0" />
                    <span>
                      {order.shippingMethod} · Payment: {order.gateway}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {isDelivered ? (
                      <button className="px-3.5 py-1.5 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500" /> Review (+50 pts)
                      </button>
                    ) : (
                      <button className="px-3.5 py-1.5 bg-sage-800 hover:bg-sage-900 text-stone-100 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 shadow-sm">
                        <Clock className="w-3.5 h-3.5" /> View Atelier Cam
                      </button>
                    )}
                    <button className="px-3 py-1.5 border border-stone-200 dark:border-stone-700 hover:border-stone-400 text-stone-700 dark:text-stone-300 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Invoice
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
