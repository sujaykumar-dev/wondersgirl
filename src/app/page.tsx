import React from 'react';
import { HeroBanner } from '@/components/home/HeroBanner';
import { CategoryStoryRail } from '@/components/home/CategoryStoryRail';
import { TrustMarquee } from '@/components/home/TrustMarquee';
import { HotPicksSection } from '@/components/home/HotPicksSection';
import { RecommendedSection } from '@/components/home/RecommendedSection';
import { StorytellingSection } from '@/components/home/StorytellingSection';
import { CuratedDealsSection } from '@/components/home/CuratedDealsSection';
import { RecentlyViewedSection } from '@/components/home/RecentlyViewedSection';
import { TestimonialMarquee } from '@/components/home/TestimonialMarquee';
import {
  getCategoryStoryPills,
  getHotPicks,
  getProductsUnderPrice,
  getAllApprovedProducts,
} from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [categoryPills, hotPicks, dealsUnder2999, allProducts] = await Promise.all([
    getCategoryStoryPills(),
    getHotPicks(),
    getProductsUnderPrice(299900),
    getAllApprovedProducts(),
  ]);

  return (
    <div className="w-full flex flex-col">
      {/* 1. Hero Banner with Atmospheric Capsule Showcase */}
      <HeroBanner />

      {/* 2. Visual "Shop by Category" Circular Story Rail */}
      <CategoryStoryRail categories={categoryPills} />

      {/* 3. 4-Pillar Trust Marquee */}
      <TrustMarquee />

      {/* 4. "Today's Hot Picks" with Interactive Category Switcher Tabs */}
      <HotPicksSection products={hotPicks} />

      {/* 5. "Recommended For You" with Client-Side Affinity Personalization */}
      <RecommendedSection allProducts={allProducts} />

      {/* 6. Living Atelier Botanical Storytelling & Handcrafted Loom Origin */}
      <StorytellingSection />

      {/* 7. "Everyday Natural Luxury Under ₹2,999" Curated Value & Gifting Rail */}
      <CuratedDealsSection products={dealsUnder2999} />

      {/* 8. "Recently Viewed" Session Memory Shelf */}
      <RecentlyViewedSection allProducts={allProducts} />

      {/* 9. Verified Customer Social Proof Testimonials */}
      <TestimonialMarquee />
    </div>
  );
}
