import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProducts, getCategories } from '@/lib/catalog';
import { CollectionCatalog } from '@/components/catalog/CollectionCatalog';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

const categoryMetaMap: Record<
  string,
  { title: string; description: string }
> = {
  silk: {
    title: 'Organic Peace Silk',
    description:
      'Cruelty-free Ahimsa peace silks loomed at 22 and 25 momme weight, hand-dyed in Provence with wild botanical flora.',
  },
  knitwear: {
    title: 'Conscious Knitwear',
    description:
      'Regenerative Peruvian baby alpaca and white Mongolian cashmere spun sustainably by heritage artisans.',
  },
  apothecary: {
    title: 'Botanical Apothecary',
    description:
      'Solar-infused floral elixirs, copper-distilled Damascena rose waters, and therapeutic restorative night balms.',
  },
  home: {
    title: 'Sanctuary Living',
    description:
      'Belgian stonewashed linen bedding, peace silk pillowcases, and natural wardrobe moth-defense sachets.',
  },
  growth: {
    title: 'Ambition & Growth',
    description:
      'Mindful intention stationery, artisan bound daily journals, and creative entrepreneurship folios for the modern visionary.',
  },
  capsules: {
    title: 'Bespoke Terroir Capsules',
    description:
      'Numbered limited small-batch editions dyed with solar Mediterranean flora in Provence micro-cooperatives.',
  },
  harvest: {
    title: 'Autumn Harvest Capsule 2026',
    description:
      'Limited seasonal editions crafted from rare botanical dyes and harvest peace silks. Available while batches last.',
  },
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const meta = categoryMetaMap[category];

  if (!meta) {
    return {
      title: 'Collection — Wonders Girl Botanical Sanctuary',
    };
  }

  return {
    title: `${meta.title} — Wonders Girl Botanical Sanctuary`,
    description: meta.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const meta = categoryMetaMap[category];

  if (!meta) {
    notFound();
  }

  // Filter products for category (for 'harvest', show all featured harvest items)
  const filterCategory = category === 'harvest' ? 'all' : category;
  const allProducts = await getProducts();
  const categoryProducts =
    category === 'harvest'
      ? allProducts.filter((p) => p.isFeatured)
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
