import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProducts, getCategories } from '@/lib/catalog';
import { CollectionCatalog } from '@/components/catalog/CollectionCatalog';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

const categoryMetaMap: Record<
  string,
  { title: string; description: string }
> = {
  silk: {
    title: 'Dresses & Pure Silk',
    description:
      '100% pure mulberry silk dresses, kurtas, and robes crafted with natural dyes and fine tailoring.',
  },
  knitwear: {
    title: 'Sweaters & Cardigans',
    description:
      'Ultra-soft sweaters, cardigans, and pullovers designed for comfort, warmth, and effortless daily style.',
  },
  apothecary: {
    title: 'Beauty & Skincare',
    description:
      'Pure cold-pressed face oils, floral facial mists, and gentle natural skincare free from toxic chemicals.',
  },
  home: {
    title: 'Home & Living',
    description:
      'Pure linen bedsheets, silk pillowcases, scented wardrobe sachets, and relaxed home essentials.',
  },
  growth: {
    title: 'Stationery & Planners',
    description:
      'Daily planners, hardbound cotton notebooks, and gift stationery sets to organize your schedule.',
  },
  capsules: {
    title: 'Trending Collections',
    description:
      'Handpicked seasonal specials and limited festive collections crafted with authentic fabrics.',
  },
  harvest: {
    title: 'New Arrivals',
    description:
      'Fresh arrivals across pure silk dresses, soft knitwear, beauty essentials, and home decor.',
  },
  all: {
    title: 'All Products',
    description:
      'Discover our complete collection of pure silk dresses, cozy knitwear, and natural skincare.',
  },
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const meta = categoryMetaMap[category];

  if (!meta) {
    return {
      title: 'Collection — Wonders Girl',
    };
  }

  return {
    title: `${meta.title} — Wonders Girl`,
    description: meta.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const dynamicCats = await getCategories();
  const dynamicMatch = dynamicCats.find((c) => c.slug === category);
  const meta =
    categoryMetaMap[category] ||
    (dynamicMatch ? { title: dynamicMatch.name, description: dynamicMatch.description } : null);

  if (!meta) {
    notFound();
  }

  // Filter products for category
  const allProducts = await getProducts();
  const categoryProducts =
    category === 'harvest'
      ? allProducts.filter((p) => p.isFeatured)
      : category === 'all'
      ? allProducts
      : allProducts.filter((p) => p.categorySlug === category);

  return (
    <CollectionCatalog
      initialProducts={categoryProducts}
      categoryTitle={meta.title}
      categoryDescription={meta.description}
      activeCategorySlug={category}
    />
  );
}
