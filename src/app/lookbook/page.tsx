'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ShoppingBag, ArrowRight, Eye, Check, X } from 'lucide-react';
import { useCartStore } from '@/lib/cartStore';
import { formatINR } from '@/lib/formatters';

interface LookbookHotspot {
  id: string;
  xPercent: number; // percentage from left
  yPercent: number; // percentage from top
  productId: string;
  slug: string;
  title: string;
  category: string;
  priceCents: number;
  image: string;
  variantId: string;
  variantSku: string;
  colorName: string;
  colorHex: string;
  size: string;
  terroirOrigin: string;
}

const look1Hotspots: LookbookHotspot[] = [
  {
    id: 'spot-01',
    xPercent: 44,
    yPercent: 32,
    productId: 'wg-prod-13',
    slug: 'the-riviera-pure-silk-wrap-dress',
    title: 'The Riviera Pure Silk Wrap Dress',
    category: 'Dresses & Pure Silk',
    priceCents: 499900,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-13-champagne-s',
    variantSku: 'WG-DRS-CHAMP-S',
    colorName: 'Champagne Beige',
    colorHex: '#E6D7CB',
    size: 'S',
    terroirOrigin: '100% Pure Mulberry Silk',
  },
  {
    id: 'spot-02',
    xPercent: 62,
    yPercent: 48,
    productId: 'wg-prod-14',
    slug: 'aura-organic-cashmere-cardigan',
    title: 'Aura Soft Knit Button Cardigan',
    category: 'Sweaters & Cardigans',
    priceCents: 249900,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-14-oatmeal-s',
    variantSku: 'WG-CSH-OAT-S',
    colorName: 'Oatmeal Beige',
    colorHex: '#D8CFC4',
    size: 'S',
    terroirOrigin: 'Everyday Knits',
  },
  {
    id: 'spot-03',
    xPercent: 38,
    yPercent: 78,
    productId: 'wg-prod-15',
    slug: 'sloane-pleated-linen-trouser',
    title: 'Sloane High-Rise Pleated Linen Trousers',
    category: 'Home & Living',
    priceCents: 219900,
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-15-ecru-4',
    variantSku: 'WG-TRS-ECRU-4',
    colorName: 'Natural Ecru',
    colorHex: '#EAE5D9',
    size: 'S (28)',
    terroirOrigin: '100% Pure Linen',
  },
];

const look2Hotspots: LookbookHotspot[] = [
  {
    id: 'spot-04',
    xPercent: 28,
    yPercent: 40,
    productId: 'wg-prod-03',
    slug: 'botanical-calendula-body-elixir',
    title: 'Calendula Glow Body Oil (100ml)',
    category: 'Beauty & Skincare',
    priceCents: 89900,
    image: 'https://images.unsplash.com/photo-1608248597359-0f0f46c659e9?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-03-100ml',
    variantSku: 'WG-APO-CAL-100',
    colorName: 'Golden Amber',
    colorHex: '#D4A373',
    size: '100ml',
    terroirOrigin: '100% Cold-Pressed',
  },
  {
    id: 'spot-05',
    xPercent: 68,
    yPercent: 36,
    productId: 'wg-prod-05',
    slug: 'provence-lavender-cellular-night-serum',
    title: 'Lavender Restorative Night Serum (50ml)',
    category: 'Beauty & Skincare',
    priceCents: 99900,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-05-50ml',
    variantSku: 'WG-APO-SRM-50',
    colorName: 'Lavender Violet',
    colorHex: '#584B66',
    size: '50ml',
    terroirOrigin: 'Organic Beauty',
  },
  {
    id: 'spot-06',
    xPercent: 52,
    yPercent: 72,
    productId: 'wg-prod-17',
    slug: 'mindful-daily-intention-journal-set',
    title: 'Daily Planner & Metal Bookmark Gift Set',
    category: 'Stationery & Planners',
    priceCents: 69900,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-17-os',
    variantSku: 'WG-GRO-JRNL-OS',
    colorName: 'Natural Linen & Brass',
    colorHex: '#D5CBBF',
    size: 'Standard A5',
    terroirOrigin: 'Stationery Gift Sets',
  },
];

export default function LookbookPage() {
  const [activeSpot, setActiveSpot] = useState<LookbookHotspot | null>(null);
  const [addedSpotId, setAddedSpotId] = useState<string | null>(null);
  const { addItem, openCart } = useCartStore();

  const handleQuickAdd = (spot: LookbookHotspot) => {
    addItem({
      productId: spot.productId,
      slug: spot.slug,
      title: spot.title,
      variantId: spot.variantId,
      variantSku: spot.variantSku,
      colorName: spot.colorName,
      colorHex: spot.colorHex,
      size: spot.size,
      priceCents: spot.priceCents,
      imageUrl: spot.image,
      quantity: 1,
      terroirOrigin: spot.terroirOrigin,
    });

    setAddedSpotId(spot.id);
    setTimeout(() => {
      setAddedSpotId(null);
      openCart();
    }, 600);
  };

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-12 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs uppercase tracking-widest text-[var(--wg-accent-clay)] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Lookbook</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[var(--wg-text-primary)] font-normal leading-tight">
            Shop The Complete Look
          </h1>

          <p className="text-sm sm:text-base text-[var(--wg-text-secondary)] leading-relaxed">
            Click on any item marker to inspect product details and add directly to your shopping cart.
          </p>
        </div>

        {/* Scene 1 */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-baseline justify-between gap-2 border-b border-[var(--wg-border-subtle)] pb-4">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
                Look 01 · Effortless Daywear
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                Pure Silk Wrap &amp; Soft Knit Cardigan
              </h2>
            </div>
            <span className="text-xs text-[var(--wg-text-muted)] font-mono">
              3 Featured Items
            </span>
          </div>

          <div className="relative aspect-[4/5] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-xl bg-stone-900">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
              alt="Wonders Girl Look 1"
              fill
              className="object-cover opacity-95"
              priority
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

            {/* Hotspot Markers */}
            {look1Hotspots.map((spot) => {
              const isActive = activeSpot?.id === spot.id;
              return (
                <div
                  key={spot.id}
                  style={{ top: `${spot.yPercent}%`, left: `${spot.xPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <button
                    type="button"
                    onClick={() => setActiveSpot(isActive ? null : spot)}
                    aria-label={`View ${spot.title}`}
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-[var(--wg-accent-clay)] text-white scale-125 shadow-xl ring-4 ring-white/50'
                        : 'bg-white/90 text-stone-900 hover:scale-110 shadow-lg'
                    }`}
                  >
                    <span className="absolute inset-0 rounded-full bg-white/40 animate-ping pointer-events-none" />
                    <Sparkles className="w-4 h-4" />
                  </button>

                  {/* Popover Card */}
                  {isActive && (
                    <div className="absolute left-1/2 bottom-full -translate-x-1/2 mb-4 w-64 sm:w-72 p-4 rounded-2xl bg-[var(--wg-bg-surface)] text-[var(--wg-text-primary)] shadow-2xl border border-[var(--wg-border-subtle)] z-30 animate-in fade-in zoom-in-95">
                      <button
                        type="button"
                        onClick={() => setActiveSpot(null)}
                        className="absolute top-2.5 right-2.5 p-1 rounded-full text-[var(--wg-text-muted)] hover:text-[var(--wg-text-primary)]"
                        aria-label="Close preview"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="flex gap-3">
                        <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                          <Image src={spot.image} alt={spot.title} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0 pr-4">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-semibold block">
                            {spot.category}
                          </span>
                          <h4 className="font-serif text-sm font-medium leading-tight truncate mt-0.5">
                            {spot.title}
                          </h4>
                          <div className="mt-1 font-semibold text-sm font-mono">
                            {formatINR(spot.priceCents)}
                          </div>
                          <span className="text-[10px] text-[var(--wg-text-muted)] block truncate mt-0.5">
                            {spot.terroirOrigin}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--wg-border-subtle)] flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(spot)}
                          className="flex-1 py-2 px-3 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-all flex items-center justify-center gap-1.5"
                        >
                          {addedSpotId === spot.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added!</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/products/${spot.slug}`}
                          className="p-2 rounded-full border border-[var(--wg-border-subtle)] hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)]"
                          aria-label="View product page"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Scene 2 */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-baseline justify-between gap-2 border-b border-[var(--wg-border-subtle)] pb-4">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
                Look 02 · Self-Care Essentials
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                Organic Skincare &amp; Daily Planner Set
              </h2>
            </div>
            <span className="text-xs text-[var(--wg-text-muted)] font-mono">
              3 Featured Items
            </span>
          </div>

          <div className="relative aspect-[4/5] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-xl bg-stone-900">
            <Image
              src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1800&q=85"
              alt="Wonders Girl Look 2"
              fill
              className="object-cover opacity-95"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20 pointer-events-none" />

            {look2Hotspots.map((spot) => {
              const isActive = activeSpot?.id === spot.id;
              return (
                <div
                  key={spot.id}
                  style={{ top: `${spot.yPercent}%`, left: `${spot.xPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <button
                    type="button"
                    onClick={() => setActiveSpot(isActive ? null : spot)}
                    aria-label={`View ${spot.title}`}
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-[var(--wg-accent-clay)] text-white scale-125 shadow-xl ring-4 ring-white/50'
                        : 'bg-white/90 text-stone-900 hover:scale-110 shadow-lg'
                    }`}
                  >
                    <span className="absolute inset-0 rounded-full bg-white/40 animate-ping pointer-events-none" />
                    <Sparkles className="w-4 h-4" />
                  </button>

                  {isActive && (
                    <div className="absolute left-1/2 bottom-full -translate-x-1/2 mb-4 w-64 sm:w-72 p-4 rounded-2xl bg-[var(--wg-bg-surface)] text-[var(--wg-text-primary)] shadow-2xl border border-[var(--wg-border-subtle)] z-30 animate-in fade-in zoom-in-95">
                      <button
                        type="button"
                        onClick={() => setActiveSpot(null)}
                        className="absolute top-2.5 right-2.5 p-1 rounded-full text-[var(--wg-text-muted)] hover:text-[var(--wg-text-primary)]"
                        aria-label="Close preview"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="flex gap-3">
                        <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                          <Image src={spot.image} alt={spot.title} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0 pr-4">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-semibold block">
                            {spot.category}
                          </span>
                          <h4 className="font-serif text-sm font-medium leading-tight truncate mt-0.5">
                            {spot.title}
                          </h4>
                          <div className="mt-1 font-semibold text-sm font-mono">
                            {formatINR(spot.priceCents)}
                          </div>
                          <span className="text-[10px] text-[var(--wg-text-muted)] block truncate mt-0.5">
                            {spot.terroirOrigin}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--wg-border-subtle)] flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(spot)}
                          className="flex-1 py-2 px-3 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-all flex items-center justify-center gap-1.5"
                        >
                          {addedSpotId === spot.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added!</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add to Cart</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/products/${spot.slug}`}
                          className="p-2 rounded-full border border-[var(--wg-border-subtle)] hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)]"
                          aria-label="View product page"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
