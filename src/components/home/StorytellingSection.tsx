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
                alt="Natural Fabric Dyeing"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-[10px]">
                <span className="font-semibold block">Natural Plant Dyes</span>
                <span className="text-white/80">Skin-Friendly & Non-Toxic</span>
              </div>
            </div>

            <div className="relative aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-sm translate-y-6 sm:translate-y-10">
              <Image
                src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=85"
                alt="100% Pure Mulberry Silk"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-[10px]">
                <span className="font-semibold block">Pure Mulberry Silk</span>
                <span className="text-white/80">Breathable & Durable</span>
              </div>
            </div>
          </div>

          {/* Editorial Story Text on Right */}
          <div className="lg:col-span-6 space-y-6 lg:pl-6">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
              <Compass className="w-3.5 h-3.5" />
              <span>Crafted with Honesty & Care</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)] leading-[1.15]">
              Pure fabrics and safe colors, made to last.
            </h2>

            <p className="text-sm sm:text-base text-[var(--wg-text-secondary)] leading-relaxed">
              Every Wonders Girl product is crafted with 100% natural fibers and ethical manufacturing. We prioritize comfort, longevity, and purity in every single stitch, bringing you timeless clothes that feel incredible against your skin.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wg-accent-sage)] mb-1">
                  <Sun className="w-4 h-4" />
                  <span>Plant-Based Dyes</span>
                </div>
                <p className="text-xs text-[var(--wg-text-secondary)] leading-relaxed">
                  Dyed with natural plant and mineral pigments. Completely free from harmful chemicals, azo dyes, and skin irritants.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--wg-accent-sage)] mb-1">
                  <Droplet className="w-4 h-4" />
                  <span>100% Pure Natural Fibers</span>
                </div>
                <p className="text-xs text-[var(--wg-text-secondary)] leading-relaxed">
                  Pure mulberry silk, natural linen, and soft organic cotton woven for lightweight breathability in all seasons.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/story"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--wg-accent-clay)] hover:underline group"
              >
                <span>Read Our Full Story</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
