import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Leaf, CheckCircle2 } from 'lucide-react';

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden py-16 lg:py-28 px-4 sm:px-6 lg:px-8 border-b border-[var(--wg-border-subtle)] bg-[var(--wg-bg-page)] transition-colors">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Editorial Copy */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-sage)] text-xs font-medium tracking-wide border border-[var(--wg-border-subtle)]">
            <Leaf className="w-3.5 h-3.5" />
            <span>New Season Collection · Handcrafted Pure Fabrics</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.08] text-[var(--wg-text-primary)]">
            Pure Natural Fabrics, <br />
            <span className="italic text-[var(--wg-accent-sage)]">Everyday Comfort.</span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--wg-text-secondary)] max-w-xl leading-relaxed">
            Handcrafted pure silk dresses, soft knitwear, and gentle organic skincare made with 100% natural materials. Designed for effortless style, daily comfort, and long-lasting quality.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-3">
            <Link
              href="/collections/capsules"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[var(--wg-accent-sage)] text-white font-medium text-sm hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-md"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/collections/all"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[var(--wg-bg-surface)] text-[var(--wg-text-primary)] font-medium text-sm border border-[var(--wg-border-subtle)] hover:bg-[var(--wg-bg-subtle)] transition-all"
            >
              <span>View All Products</span>
            </Link>
          </div>

          {/* Micro Trust Indicators */}
          <div className="pt-6 border-t border-[var(--wg-border-subtle)] flex flex-wrap items-center gap-6 text-xs text-[var(--wg-text-muted)]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>100% Pure & Authentic</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>Free Delivery Above ₹999</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>Cash on Delivery & UPI</span>
            </div>
          </div>
        </div>

        {/* Right Product Showcase Photo */}
        <div className="lg:col-span-5 relative">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[var(--wg-border-subtle)] bg-[var(--wg-bg-surface)] aspect-[4/5]">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
              alt="Wonders Girl Pure Silk Dress"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-[var(--wg-bg-surface)]/90 backdrop-blur-md border border-[var(--wg-border-subtle)] text-[var(--wg-text-primary)] shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[var(--wg-accent-clay)] font-bold">
                    Featured Collection
                  </span>
                  <h4 className="font-serif text-lg font-medium text-[var(--wg-text-primary)]">
                    Riviera Pure Silk Robe
                  </h4>
                  <p className="text-xs text-[var(--wg-text-secondary)]">
                    100% pure organic mulberry silk
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-base font-semibold font-mono text-[var(--wg-text-primary)]">
                    ₹3,499
                  </span>
                  <div className="text-[10px] text-[var(--wg-accent-sage)] font-medium">In Stock</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
