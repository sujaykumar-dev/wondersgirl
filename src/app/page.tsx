import React from 'react';
import { HeroBanner } from '@/components/home/HeroBanner';
import { TrustMarquee } from '@/components/home/TrustMarquee';
import { HarvestShowcase } from '@/components/home/HarvestShowcase';
import { StorytellingSection } from '@/components/home/StorytellingSection';
import { TestimonialMarquee } from '@/components/home/TestimonialMarquee';
import { getFeaturedProducts } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="w-full flex flex-col">
      {/* 1. Hero Banner with Atmospheric Capsule Showcase */}
      <HeroBanner />

      {/* 2. 4-Pillar Trust Marquee */}
      <TrustMarquee />

      {/* 3. Curated Harvest Essentials Product Grid */}
      <HarvestShowcase products={featuredProducts} />

      {/* 4. Living Atelier Botanical Storytelling */}
      <StorytellingSection />

      {/* 5. Verified Customer Social Proof Testimonials */}
      <TestimonialMarquee />
    </div>
  );
}
