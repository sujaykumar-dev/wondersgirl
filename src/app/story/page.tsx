import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Leaf, Sun, Droplet, ShieldCheck, Sparkles, Heart } from 'lucide-react';

export const metadata = {
  title: 'Our Story & Craftsmanship — Wonders Girl',
  description:
    'Pure mulberry silks, natural plant-based dyes, and sustainable knitwear crafted with care and transparency.',
};

export default function StoryPage() {
  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-12 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs uppercase tracking-widest text-[var(--wg-accent-clay)] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Honest Craftsmanship &amp; Purity</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[var(--wg-text-primary)] font-normal leading-[1.1]">
            Pure Natural Fabrics, <br />
            <span className="italic text-[var(--wg-accent-sage)]">Made with Care.</span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--wg-text-secondary)] leading-relaxed font-light">
            In an industry filled with synthetic polyester and misleading claims, Wonders Girl brings you honest clothing made with 100% natural, breathable fabrics.
          </p>
        </div>

        {/* Feature Hero Image */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-xl">
          <Image
            src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=85"
            alt="Pure Mulberry Silk Weaving"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-black/60 backdrop-blur-md text-white text-xs max-w-lg">
            <span className="font-semibold block text-sm font-serif">Handcrafted Silk &amp; Natural Textiles</span>
            <span className="text-white/80">
              High-density pure mulberry silk woven by skilled artisan weavers with decades of expertise.
            </span>
          </div>
        </div>

        {/* Pillar 1: Pure Natural Silk */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-6">
          <div className="md:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              <Leaf className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>Pillar 01 · Pure Fabrics</span>
            </div>
            <h2 className="font-serif text-3xl text-[var(--wg-text-primary)] font-normal">
              100% Pure Mulberry Silk
            </h2>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              We use 100% pure Grade-A mulberry silk known for its natural strength, smooth drape, and hypoallergenic properties. Silk naturally regulates body temperature, keeping you cool in summer and pleasantly warm in winter.
            </p>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              Our garments are woven without synthetic polyester blending, ensuring true fabric breathability and long-lasting durability.
            </p>
          </div>

          <div className="md:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-md">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80"
              alt="Natural Fabric Dyeing"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Pillar 2: Natural Plant Dyes */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-6">
          <div className="md:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-md order-2 md:order-1">
            <Image
              src="https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80"
              alt="Safe Plant Colors"
              fill
              className="object-cover"
            />
          </div>

          <div className="md:col-span-6 space-y-4 order-1 md:order-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              <Sun className="w-4 h-4 text-[var(--wg-accent-ochre)]" />
              <span>Pillar 02 · Skin-Safe Colors</span>
            </div>
            <h2 className="font-serif text-3xl text-[var(--wg-text-primary)] font-normal">
              Gentle Botanical &amp; Safe Colors
            </h2>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              Cheap synthetic dyes often contain heavy metals and toxic chemicals that can cause skin rashes and allergies. Our fabrics are colored with skin-safe, certified organic natural pigments and plant extracts.
            </p>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              Every color batch is tested for skin compatibility and colorfastness, so your garments remain vibrant wash after wash.
            </p>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-sage)] mx-auto flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium">
              100% Authentic Quality
            </h4>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              Every garment is strictly inspected for stitching strength, drape, and fabric purity.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-clay)] mx-auto flex items-center justify-center">
              <Droplet className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium">
              Eco-Friendly Manufacturing
            </h4>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              Low-impact water usage and responsible waste handling throughout production.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-ochre)] mx-auto flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium">
              7-Day Easy Returns
            </h4>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              Doorstep exchange or quick refunds if you need a different size or fit.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center pt-4 pb-8 space-y-4">
          <h3 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal">
            Discover Timeless Natural Elegance
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/collections/silk"
              className="px-8 py-3.5 rounded-full bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm flex items-center gap-2"
            >
              <span>Explore Silk Dresses</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/lookbook"
              className="px-8 py-3.5 rounded-full bg-[var(--wg-bg-surface)] hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-primary)] text-xs font-semibold tracking-wider uppercase transition-all border border-[var(--wg-border-subtle)]"
            >
              View Lookbook
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
