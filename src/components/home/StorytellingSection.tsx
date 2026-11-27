import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Compass, Droplet, Sun } from 'lucide-react';

export function StorytellingSection() {
  return (
    <section className="py-24 bg-[var(--wg-bg-surface)] border-t border-b border-[var(--wg-border-subtle)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Dual Image Grid on Left */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6">
            <div className="relative aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-sm">
              <Image
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=85"
                alt="Botanical Sun Dyeing in Copper Vats"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-[10px]">
                <span className="font-semibold block">Solar Indigo & Madder Vats</span>
                <span className="text-white/80">Apt, Provence · 28°C Cure</span>
              </div>
            </div>

            <div className="relative aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-sm translate-y-6 sm:translate-y-10">
              <Image
                src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=85"
                alt="22-Momme Organic Peace Silk Weave"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-[10px]">
                <span className="font-semibold block">Ahimsa Silk Loom</span>
                <span className="text-white/80">Zero Silk-Moth Harm</span>
              </div>
            </div>
          </div>

          {/* Editorial Story Text on Right */}
          <div className="lg:col-span-6 space-y-6 lg:pl-6">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
              <Compass className="w-3.5 h-3.5" />
              <span>The Living Atelier Manifesto</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)] leading-[1.15]">
              Dyed by the sun with wild flora, never synthetic petroleum.
            </h2>

            <p className="text-sm sm:text-base text-[var(--wg-text-secondary)] leading-relaxed">
              Every Wonders Girl garment begins in certified organic soil. In an industry defined by toxic petroleum coatings and concealed supply chains, we practice radical sensory transparency.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wg-accent-sage)] mb-1">
                  <Sun className="w-4 h-4" />
                  <span>Solar Energy Infusion</span>
                </div>
                <p className="text-xs text-[var(--wg-text-secondary)]">
                  Cured under Mediterranean sunlight to naturally bond organic plant tannins to silk proteins.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wg-accent-clay)] mb-1">
                  <Droplet className="w-4 h-4" />
                  <span>Closed-Loop River Water</span>
                </div>
                <p className="text-xs text-[var(--wg-text-secondary)]">
                  100% of rinse water is purified through gravel and reed beds before returning to the watershed.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <Link
                href="/story"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[var(--wg-accent-sage)] text-white text-sm font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm"
              >
                <span>Read the Complete Terroir Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
