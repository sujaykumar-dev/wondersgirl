import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Leaf, Sun, Droplet, ShieldCheck, Sparkles, Heart } from 'lucide-react';

export const metadata = {
  title: 'Terroir & Sourcing Story — Wonders Girl Botanical Sanctuary',
  description:
    'Our radical transparency manifesto: ethical Ahimsa peace silks, solar copper vat dyes in Provence, and regenerative Andean alpaca fleece.',
};

export default function StoryPage() {
  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-12 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs uppercase tracking-widest text-[var(--wg-accent-clay)] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Radical Supply Chain Transparency</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl text-[var(--wg-text-primary)] font-normal leading-[1.1]">
            Dyed by the Sun, <br />
            <span className="italic text-[var(--wg-accent-sage)]">Woven with Sacred Care.</span>
          </h1>

          <p className="text-base sm:text-lg text-[var(--wg-text-secondary)] leading-relaxed font-light">
            In an industry defined by toxic petroleum coatings and opaque supply chains, Wonders Girl is a slow sanctuary for the discerning woman.
          </p>
        </div>

        {/* Feature Hero Image */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-xl">
          <Image
            src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=85"
            alt="Provence Ahimsa Silk Loom"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-black/60 backdrop-blur-md text-white text-xs max-w-lg">
            <span className="font-semibold block text-sm font-serif">Atelier de Provence · Apt, France</span>
            <span className="text-white/80">
              Cruelty-free non-violent silk threads loomed by third-generation weavers.
            </span>
          </div>
        </div>

        {/* Pillar 1: Non-Violent Ahimsa Silk */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-6">
          <div className="md:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              <Leaf className="w-4 h-4 text-[var(--wg-accent-sage)]" />
              <span>Chapter 01 · Non-Violence</span>
            </div>
            <h2 className="font-serif text-3xl text-[var(--wg-text-primary)] font-normal">
              What is Ahimsa Peace Silk?
            </h2>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              Traditional commercial sericulture boils cocoons while the pupae are still inside to preserve single continuous threads. We reject this violence entirely.
            </p>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              Our Ahimsa silk permits the Bombyx mori moth to naturally hatch and take flight before the empty cocoon is harvested. The resulting yarn has an organic, tactile texture resembling fine wild raw silk with deep natural luster.
            </p>
          </div>

          <div className="md:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-md">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80"
              alt="Botanical Dye Vats in Provence"
              fill
              className="object-cover"
            />
          </div>
        </div>

        {/* Pillar 2: Living Terroir Dyes */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-6">
          <div className="md:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden border border-[var(--wg-border-subtle)] shadow-md order-2 md:order-1">
            <Image
              src="https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80"
              alt="Plant Extraction and Sun Curing"
              fill
              className="object-cover"
            />
          </div>

          <div className="md:col-span-6 space-y-4 order-1 md:order-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              <Sun className="w-4 h-4 text-[var(--wg-accent-ochre)]" />
              <span>Chapter 02 · Living Botanicals</span>
            </div>
            <h2 className="font-serif text-3xl text-[var(--wg-text-primary)] font-normal">
              Sun-Cured with Provence Flora
            </h2>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              Petroleum dyes release heavy metals and micro-plastics that irritate delicate skin. In contrast, our garments are submerged in copper vats steeped with wild madder roots, lavender hydrosol, and pomegranate skins.
            </p>
            <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed">
              The hues mature under southern French sunlight, creating living tonal shifts that evolve gracefully over years of mindful wear.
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
              GOTS Organic Certified
            </h4>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              License #CU-849201 auditing 100% organic fiber and fair living wages.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-clay)] mx-auto flex items-center justify-center">
              <Droplet className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium">
              Closed-Loop River Water
            </h4>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              100% of rinse water filtered through natural reed beds before returning to the watershed.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-ochre)] mx-auto flex items-center justify-center">
              <Heart className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium">
              Circular Lifetime Repair
            </h4>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              Free repair stitch kit and complimentary seam repair for all Wonders Circle members.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center pt-4 pb-8 space-y-4">
          <h3 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal">
            Experience the Touch of Sacred Craft
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/collections/silk"
              className="px-8 py-3.5 rounded-full bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm flex items-center gap-2"
            >
              <span>Explore Peace Silk Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/lookbook"
              className="px-8 py-3.5 rounded-full bg-[var(--wg-bg-surface)] hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-primary)] text-xs font-semibold tracking-wider uppercase transition-all border border-[var(--wg-border-subtle)]"
            >
              Shop Curated Lookbook
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
