import React from 'react';
import { Metadata } from 'next';
import { getProducts } from '@/lib/catalog';
import { CollectionCatalog } from '@/components/catalog/CollectionCatalog';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Collections — Wonders Girl',
  description:
    'Explore our complete collection of pure silk dresses, soft knitwear, natural skincare, and home essentials.',
};

export default async function CollectionsPage() {
  const products = await getProducts();

  return (
    <CollectionCatalog
      initialProducts={products}
      categoryTitle="All Collections"
      categoryDescription="Handcrafted with care. Explore pure silk dresses, cozy everyday knitwear, natural skincare, and home essentials."
      activeCategorySlug="all"
    />
  );
}
