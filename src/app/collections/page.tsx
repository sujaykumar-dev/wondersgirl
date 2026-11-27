import React from 'react';
import { Metadata } from 'next';
import { getProducts } from '@/lib/catalog';
import { CollectionCatalog } from '@/components/catalog/CollectionCatalog';

export const metadata: Metadata = {
  title: 'All Collections — Wonders Girl Botanical Sanctuary',
  description:
    'Explore the complete catalogue of GOTS certified organic peace silks, conscious Andean alpaca knitwear, and wild-crafted botanical apothecary.',
};

export default async function CollectionsPage() {
  const products = await getProducts();

  return (
    <CollectionCatalog
      initialProducts={products}
      categoryTitle="All Sanctuary Creations"
      categoryDescription="Handcrafted with intention. Explore conscious peace silks, cloud-soft regenerative alpaca knitwear, and cold-pressed botanical apothecary."
      activeCategorySlug="all"
    />
  );
}
