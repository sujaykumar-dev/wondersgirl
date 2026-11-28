'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ShoppingBag, ArrowRight, Eye, Check, X } from 'lucide-react';
import { useCartStore } from '@/lib/cartStore';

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
    category: 'Organic Peace Silk',
    priceCents: 24800,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-13-champagne-s',
    variantSku: 'WG-DRS-CHAMP-S',
    colorName: 'Champagne Silk',
    colorHex: '#E6D7CB',
    size: 'S',
    terroirOrigin: 'Apt Atelier · Provence',
  },
  {
    id: 'spot-02',
    xPercent: 62,
    yPercent: 48,
    productId: 'wg-prod-14',
    slug: 'aura-organic-cashmere-cardigan',
    title: 'Aura Organic Cashmere Cardigan',
    category: 'Conscious Knitwear',
    priceCents: 18500,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-14-oatmeal-s',
    variantSku: 'WG-CSH-OAT-S',
    colorName: 'Oatmeal Taupe',
    colorHex: '#D8CFC4',
    size: 'S',
    terroirOrigin: 'Mongolian Steppes & Biella Mills',
  },
  {
    id: 'spot-03',
    xPercent: 38,
    yPercent: 78,
    productId: 'wg-prod-15',
    slug: 'sloane-pleated-linen-trouser',
    title: 'Sloane Pleated Belgian Linen Trouser',
    category: 'Sanctuary Living',
    priceCents: 16800,
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-15-ecru-4',
    variantSku: 'WG-TRS-ECRU-4',
    colorName: 'Natural Ecru',
    colorHex: '#EAE5D9',
    size: '4',
    terroirOrigin: 'Flanders Fields · Belgium',
  },
];

const look2Hotspots: LookbookHotspot[] = [
  {
    id: 'spot-04',
    xPercent: 28,
    yPercent: 40,
    productId: 'wg-prod-03',
    slug: 'botanical-calendula-body-elixir',
    title: 'Botanical Calendula Body Elixir (100ml)',
    category: 'Botanical Apothecary',
    priceCents: 9200,
    image: 'https://images.unsplash.com/photo-1608248597359-0f0f46c659e9?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-03-100ml',
    variantSku: 'WG-APO-CAL-100',
    colorName: 'Amber Glass Bottle',
    colorHex: '#D4A373',
    size: '100ml',
    terroirOrigin: 'Solar Maceration · Apt Fields',
  },
  {
    id: 'spot-05',
    xPercent: 68,
    yPercent: 36,
    productId: 'wg-prod-05',
    slug: 'provence-lavender-cellular-night-serum',
    title: 'Provence Lavender Cellular Night Serum (50ml)',
    category: 'Botanical Apothecary',
    priceCents: 11800,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-05-50ml',
    variantSku: 'WG-APO-SRM-50',
    colorName: 'Obsidian Violet Glass',
    colorHex: '#584B66',
    size: '50ml',
    terroirOrigin: 'Plateau de Valensole · High Altitude',
  },
  {
    id: 'spot-06',
    xPercent: 52,
    yPercent: 72,
    productId: 'wg-prod-17',
    slug: 'mindful-daily-intention-journal-set',
    title: 'Mindful Daily Intention Journal & Brass Bookmark Set',
    category: 'Ambition & Growth',
    priceCents: 6800,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    variantId: 'wg-var-17-os',
    variantSku: 'WG-GRO-JRNL-OS',
    colorName: 'Natural Linen & Brass',
    colorHex: '#D5CBBF',
    size: 'Standard A5',
    terroirOrigin: 'Atelier Grasse · France',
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
            <span>Interactive Editorial Lookbook</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[var(--wg-text-primary)] font-normal leading-tight">
            Shop The Curated Look
          </h1>

          <p className="text-sm sm:text-base text-[var(--wg-text-secondary)] leading-relaxed">
            Click on the pulsing botanical markers to inspect each piece&apos;s provenance, touch points, and add directly to your sanctuary bag.
          </p>
        </div>

        {/* Scene 1: Provence Morning Stroll */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-baseline justify-between gap-2 border-b border-[var(--wg-border-subtle)] pb-4">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
                Look 01 · Provence Autumn Sunlight
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                The Riviera Silk & Cashmere Silhouette
              </h2>
            </div>
            <span className="text-xs text-[var(--wg-text-muted)] font-mono">
              3 Interactive Garments
            </span>
          </div>

          <div className="relative aspect-[4/5] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-xl bg-stone-900">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
              alt="Provence Living Sanctuary Look"
              fill
              className="object-cover opacity-95"
              priority
            />

            {/* Ambient Dark Gradient on edges */}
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
                    className="relative group p-2 focus:outline-none"
                    aria-label={`Inspect ${spot.title}`}
                  >
                    {/* Pulsing ring */}
                    <span className="absolute inset-0 rounded-full bg-white/40 animate-ping group-hover:bg-[var(--wg-accent-sage)]/60" />
                    {/* Center Dot */}
                    <span
                      className={`relative flex items-center justify-center w-8 h-8 rounded-full shadow-lg border-2 border-white text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-[var(--wg-accent-clay)] text-white scale-110'
                          : 'bg-black/80 text-white hover:bg-[var(--wg-accent-sage)] hover:scale-110'
                      }`}
                    >
                      +
                    </span>
                  </button>

                  {/* Popover Card */}
                  {isActive && (
                    <div className="absolute left-1/2 bottom-full mb-3 -translate-x-1/2 w-72 sm:w-80 p-4 rounded-2xl bg-[var(--wg-bg-surface)] text-[var(--wg-text-primary)] border border-[var(--wg-border-subtle)] shadow-2xl z-30 animate-in fade-in zoom-in-95 duration-200">
                      <button
                        onClick={() => setActiveSpot(null)}
                        className="absolute top-3 right-3 p-1 rounded-full text-[var(--wg-text-muted)] hover:text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)]"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="flex gap-3">
                        <div className="relative w-20 h-24 rounded-xl overflow-hidden shrink-0 border border-[var(--wg-border-subtle)]">
                          <Image
                            src={spot.image}
                            alt={spot.title}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 pr-4">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-semibold block">
                            {spot.category}
                          </span>
                          <h4 className="font-serif text-sm font-medium leading-tight truncate mt-0.5">
                            {spot.title}
                          </h4>
                          <div className="mt-1 font-semibold text-sm">
                            ${(spot.priceCents / 100).toFixed(2)}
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
                              <span>Add to Bag</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/products/${spot.slug}`}
                          className="py-2 px-3 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] text-xs font-medium transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Scene 2: Mindful Apothecary & Morning Intention */}
        <div className="space-y-6 pt-6">
          <div className="flex flex-col sm:flex-row items-baseline justify-between gap-2 border-b border-[var(--wg-border-subtle)] pb-4">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
                Look 02 · The Morning Sanctuary
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                Apothecary Ritual & Daily Intention
              </h2>
            </div>
            <span className="text-xs text-[var(--wg-text-muted)] font-mono">
              3 Mindful Artifacts
            </span>
          </div>

          <div className="relative aspect-[4/5] sm:aspect-[16/10] w-full rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-xl bg-stone-900">
            <Image
              src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1800&q=85"
              alt="Morning Ritual and Botanical Apothecary"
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
                    className="relative group p-2 focus:outline-none"
                    aria-label={`Inspect ${spot.title}`}
                  >
                    <span className="absolute inset-0 rounded-full bg-white/40 animate-ping group-hover:bg-[var(--wg-accent-sage)]/60" />
                    <span
                      className={`relative flex items-center justify-center w-8 h-8 rounded-full shadow-lg border-2 border-white text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-[var(--wg-accent-clay)] text-white scale-110'
                          : 'bg-black/80 text-white hover:bg-[var(--wg-accent-sage)] hover:scale-110'
                      }`}
                    >
                      +
                    </span>
                  </button>

                  {isActive && (
                    <div className="absolute left-1/2 bottom-full mb-3 -translate-x-1/2 w-72 sm:w-80 p-4 rounded-2xl bg-[var(--wg-bg-surface)] text-[var(--wg-text-primary)] border border-[var(--wg-border-subtle)] shadow-2xl z-30 animate-in fade-in zoom-in-95 duration-200">
                      <button
                        onClick={() => setActiveSpot(null)}
                        className="absolute top-3 right-3 p-1 rounded-full text-[var(--wg-text-muted)] hover:text-[var(--wg-text-primary)] hover:bg-[var(--wg-bg-subtle)]"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="flex gap-3">
                        <div className="relative w-20 h-24 rounded-xl overflow-hidden shrink-0 border border-[var(--wg-border-subtle)]">
                          <Image
                            src={spot.image}
                            alt={spot.title}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 pr-4">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-semibold block">
                            {spot.category}
                          </span>
                          <h4 className="font-serif text-sm font-medium leading-tight truncate mt-0.5">
                            {spot.title}
                          </h4>
                          <div className="mt-1 font-semibold text-sm">
                            ${(spot.priceCents / 100).toFixed(2)}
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
                              <span>Add to Bag</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/products/${spot.slug}`}
                          className="py-2 px-3 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] hover:text-[var(--wg-text-primary)] text-xs font-medium transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-center space-y-4">
          <h3 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal">
            Need Personal Styling or Sizing Advice?
          </h3>
          <p className="text-sm text-[var(--wg-text-secondary)] max-w-xl mx-auto">
            Our atelier concierge offers complimentary sizing consultations, silk care guidance, and bespoke look curation.
          </p>
          <div className="pt-2">
            <Link
              href="/collections/silk"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold tracking-wider uppercase hover:opacity-90 transition-opacity"
            >
              <span>Explore All Garments</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
