'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Plus, Check, Sparkles } from 'lucide-react';
import { useCartStore } from '../../lib/cartStore';

interface UpsellItem {
  id: string;
  productId: string;
  variantId: string;
  variantSku: string;
  slug: string;
  title: string;
  subtitle: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceCents: number;
  imageUrl: string;
}

const UPSELL_PRODUCTS: UpsellItem[] = [
  {
    id: 'wg-upsell-lavender-wash',
    productId: 'wg-prod-silk-wash',
    variantId: 'wg-var-silk-wash-250ml',
    variantSku: 'WG-APO-WASH-250',
    slug: 'botanical-silk-wash-lavender',
    title: 'Botanical Silk pH Wash',
    subtitle: 'French Lavender · 250ml',
    colorName: 'Living Lavender',
    colorHex: '#9D8BA8',
    size: '250ml',
    priceCents: 2800,
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'wg-upsell-cedar-mist',
    productId: 'wg-prod-linen-mist',
    variantId: 'wg-var-mist-100ml',
    variantSku: 'WG-APO-MIST-100',
    slug: 'provence-cedar-indigo-linen-mist',
    title: 'Provence Cedar Mist',
    subtitle: 'Aromatherapy · 100ml',
    colorName: 'Wild Indigo',
    colorHex: '#3E5066',
    size: '100ml',
    priceCents: 3400,
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'wg-upsell-silk-mask',
    productId: 'wg-prod-sleep-mask',
    variantId: 'wg-var-mask-sage',
    variantSku: 'WG-SLK-MASK-SAGE',
    slug: 'ahimsa-silk-sleep-eye-mask',
    title: 'Ahimsa Silk Sleep Mask',
    subtitle: 'Sun-dyed Peace Silk',
    colorName: 'Wild Sage',
    colorHex: '#4E604A',
    size: 'One Size',
    priceCents: 4800,
    imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=400&q=80',
  },
];

export function CartUpsellCarousel() {
  const { addItem, items } = useCartStore();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const handleAddUpsell = (item: UpsellItem) => {
    addItem({
      id: item.id,
      productId: item.productId,
      slug: item.slug,
      title: item.title,
      variantId: item.variantId,
      variantSku: item.variantSku,
      colorName: item.colorName,
      colorHex: item.colorHex,
      size: item.size,
      priceCents: item.priceCents,
      imageUrl: item.imageUrl,
    });

    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  // Filter out any upsell item already in the cart
  const availableUpsells = UPSELL_PRODUCTS.filter(
    (u) => !items.some((cartItem) => cartItem.id === u.id)
  );

  if (availableUpsells.length === 0) return null;

  return (
    <div className="py-4 border-t border-stone-200/80 dark:border-stone-800">
      <div className="flex items-center gap-1.5 mb-3">
        <Sparkles className="w-3.5 h-3.5 text-sage" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
          Mindful Care Accords
        </h4>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-none pb-1">
        {availableUpsells.map((product) => {
          const isAdded = !!addedIds[product.id];
          const formattedPrice = `$${(product.priceCents / 100).toFixed(2)}`;

          return (
            <div
              key={product.id}
              className="w-48 shrink-0 p-2.5 rounded-xl bg-sand-50 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/80 flex flex-col justify-between"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-sand-100 dark:bg-stone-800 shrink-0">
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    fill
                    sizes="60px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-serif font-medium text-stone-900 dark:text-stone-100 truncate">
                    {product.title}
                  </h5>
                  <p className="text-[10px] text-stone-500 truncate">
                    {product.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-stone-200/50 dark:border-stone-800/60">
                <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                  {formattedPrice}
                </span>
                <button
                  type="button"
                  onClick={() => handleAddUpsell(product)}
                  disabled={isAdded}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wider transition-all focus:outline-none ${
                    isAdded
                      ? 'bg-sage text-white'
                      : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-sage dark:hover:bg-sage-light dark:hover:text-stone-900'
                  }`}
                  aria-label={`Add ${product.title} to bag for ${formattedPrice}`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3 h-3 text-white" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
