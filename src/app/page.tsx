import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Leaf, Shield, CheckCircle2, Heart } from 'lucide-react';

export default function Home() {
  const featuredProducts = [
    {
      id: 'wg-01',
      title: 'Riviera Peace Silk Kimono Robe',
      price: '$248.00',
      terroir: 'Wild Forest Silk · Provence',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      badge: 'Limited Harvest',
      colors: ['#4E604A', '#E8E1D5', '#A6634E'],
      sizes: ['XS', 'S', 'M', 'L'],
    },
    {
      id: 'wg-02',
      title: 'Highland Brushed Alpaca Cardigan',
      price: '$310.00',
      terroir: 'Regenerative Alpaca · Andes Highlands',
      image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80',
      badge: 'Bestseller',
      colors: ['#2D332D', '#D1846E', '#809B7A'],
      sizes: ['S', 'M', 'L'],
    },
    {
      id: 'wg-03',
      title: 'Botanical Calendula Body Elixir (100ml)',
      price: '$86.00',
      terroir: 'Solar-Infused Calendula · Grasse',
      image: 'https://images.unsplash.com/photo-1608248597359-0a6316fa7439?auto=format&fit=crop&w=800&q=80',
      badge: 'Cold-Pressed',
      colors: ['#C6923C'],
      sizes: ['100ml'],
    },
    {
      id: 'wg-04',
      title: 'Nocturne Silk Slip Dress',
      price: '$198.00',
      terroir: 'Mulberry Peace Silk · Como',
      image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80',
      badge: 'New Harvest',
      colors: ['#121613', '#4E604A', '#F4EFE6'],
      sizes: ['XS', 'S', 'M', 'L'],
    },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 px-4 sm:px-6 lg:px-8 border-b border-[var(--wg-border-subtle)]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-sage)] text-xs font-medium tracking-wide border border-[var(--wg-border-subtle)]">
              <Leaf className="w-3.5 h-3.5" />
              <span>Autumn Harvest Capsule 2026 · Limited Batches</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-normal leading-[1.08] text-[var(--wg-text-primary)]">
              Nurtured by Nature, <br />
              <span className="italic text-[var(--wg-accent-sage)]">Crafted with Intention.</span>
            </h1>

            <p className="text-base sm:text-lg text-[var(--wg-text-secondary)] max-w-xl leading-relaxed">
              Quiet luxury woven from certified organic peace silks and conscious botanical dyes. Designed for serene living, tactile grace, and radical supply chain transparency.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                href="/collections/harvest"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[var(--wg-accent-sage)] text-white font-medium text-sm hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-md"
              >
                <span>Explore Harvest Capsule</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/story"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[var(--wg-bg-surface)] text-[var(--wg-text-primary)] font-medium text-sm border border-[var(--wg-border-subtle)] hover:bg-[var(--wg-bg-subtle)] transition-all"
              >
                <span>Read Sourcing Story</span>
              </Link>
            </div>

            {/* Micro Trust Indicators */}
            <div className="pt-6 border-t border-[var(--wg-border-subtle)] flex flex-wrap items-center gap-6 text-xs text-[var(--wg-text-muted)]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--wg-accent-sage)]" />
                <span>GOTS Certified Organic</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--wg-accent-sage)]" />
                <span>Zero Synthetic Toxins</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--wg-accent-sage)]" />
                <span>Carbon Neutral Delivery</span>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[var(--wg-border-subtle)] bg-[var(--wg-bg-surface)] aspect-[4/5]">
              <Image
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85"
                alt="Wonders Girl Autumn Peace Silk"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/90 dark:bg-black/80 backdrop-blur-md border border-white/20 text-[var(--wg-text-primary)]">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[var(--wg-accent-clay)] font-bold">
                      Terroir Accord #04
                    </span>
                    <h4 className="font-serif text-lg font-medium text-black dark:text-white">Riviera Peace Silk</h4>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300">Hand-dyed with French lavender leaves</p>
                  </div>
                  <span className="text-sm font-semibold font-mono text-black dark:text-white">$248</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Pillar Trust Marquee */}
      <section className="py-12 bg-[var(--wg-bg-subtle)] border-b border-[var(--wg-border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--wg-accent-sage)]">
              01 · Ethical Sourcing
            </span>
            <h4 className="font-serif text-base text-[var(--wg-text-primary)] font-normal">Ahimsa Peace Silk</h4>
            <p className="text-xs text-[var(--wg-text-secondary)] leading-relaxed">
              Cruelty-free silk harvested without harming the silkworm lifecycle.
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--wg-accent-sage)]">
              02 · Botanical Dyes
            </span>
            <h4 className="font-serif text-base text-[var(--wg-text-primary)] font-normal">Living Terroir Pigments</h4>
            <p className="text-xs text-[var(--wg-text-secondary)] leading-relaxed">
              Colored with wild madder root, French lavender, and pomegranate rind.
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--wg-accent-sage)]">
              03 · Carbon Neutral
            </span>
            <h4 className="font-serif text-base text-[var(--wg-text-primary)] font-normal">Mindful Delivery</h4>
            <p className="text-xs text-[var(--wg-text-secondary)] leading-relaxed">
              Complimentary on orders over $500, packaged in 100% compostable boxes.
            </p>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--wg-accent-sage)]">
              04 · Concierge Care
            </span>
            <h4 className="font-serif text-base text-[var(--wg-text-primary)] font-normal">Personal Styling</h4>
            <p className="text-xs text-[var(--wg-text-secondary)] leading-relaxed">
              30-day effortless returns and dedicated textile care consultations.
            </p>
          </div>
        </div>
      </section>

      {/* Curated Harvest Showcase */}
      <section className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
              Curated Harvest
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)] mt-1">
              Sanctuary Essentials
            </h2>
          </div>
          <Link
            href="/collections/harvest"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--wg-accent-sage)] hover:underline"
          >
            <span>View All Creations</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="group rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[var(--wg-bg-subtle)]">
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                {/* Badge */}
                <span className="absolute top-3 left-3 text-[10px] tracking-wider uppercase font-semibold px-2.5 py-1 rounded-full bg-[var(--wg-bg-surface)]/90 backdrop-blur-sm text-[var(--wg-text-primary)] border border-[var(--wg-border-subtle)]">
                  {product.badge}
                </span>

                {/* Wishlist Button */}
                <button
                  type="button"
                  aria-label="Add to wishlist"
                  className="absolute top-3 right-3 p-2 rounded-full bg-[var(--wg-bg-surface)]/80 backdrop-blur-sm text-[var(--wg-text-secondary)] hover:text-[var(--wg-accent-clay)] hover:bg-[var(--wg-bg-surface)] transition-all"
                >
                  <Heart className="w-4 h-4" />
                </button>

                {/* Quick Add Size Pill Row on Hover */}
                <div className="absolute inset-x-3 bottom-3 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-1.5 p-2 rounded-2xl bg-[var(--wg-bg-surface)]/95 backdrop-blur-md shadow-lg border border-[var(--wg-border-subtle)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--wg-text-muted)] mr-1">Quick Add:</span>
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className="px-2 py-1 rounded-lg text-xs font-semibold hover:bg-[var(--wg-accent-sage)] hover:text-white transition-colors text-[var(--wg-text-primary)]"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] tracking-wider uppercase font-medium text-[var(--wg-accent-clay)]">
                    {product.terroir}
                  </span>
                  <h3 className="font-serif text-lg text-[var(--wg-text-primary)] mt-1 font-normal group-hover:text-[var(--wg-accent-sage)] transition-colors line-clamp-1">
                    {product.title}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--wg-border-subtle)] flex items-center justify-between">
                  <span className="font-mono text-sm font-medium text-[var(--wg-text-primary)]">
                    {product.price}
                  </span>
                  {/* Swatches */}
                  <div className="flex items-center gap-1.5">
                    {product.colors.map((color, i) => (
                      <span
                        key={i}
                        className="w-3 h-3 rounded-full border border-black/10 dark:border-white/20 shadow-xs"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sensorial Storytelling Section */}
      <section className="py-20 bg-[var(--wg-bg-surface)] border-t border-b border-[var(--wg-border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-[var(--wg-border-subtle)]">
              <Image
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
                alt="Botanical Dyeing in Provence"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="space-y-6">
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
                The Living Atelier
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[var(--wg-text-primary)] leading-tight">
                Dyed with French botanical sun cures, never synthetic petroleum.
              </h2>
              <p className="text-base text-[var(--wg-text-secondary)] leading-relaxed">
                Every Wonders Girl garment begins in certified organic soil. Our peace silks are harvested ethically without harming silk moths, then sun-cured with local marigold, indigo, and madder root in artisanal copper vats in Provence.
              </p>
              <div className="pt-2">
                <Link
                  href="/story"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-sm font-medium hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm"
                >
                  <span>Explore the Atelier Accord</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
