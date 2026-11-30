'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Plus, Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { useCartStore } from '../../lib/cartStore';
import { formatINR } from '../../lib/formatters';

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
    title: 'Gentle Silk Fabric Wash',
    subtitle: 'Lavender Scent · 250ml',
    colorName: 'Living Lavender',
    colorHex: '#9D8BA8',
    size: '250ml',
    priceCents: 39900,
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'wg-upsell-cedar-mist',
    productId: 'wg-prod-linen-mist',
    variantId: 'wg-var-mist-100ml',
    variantSku: 'WG-APO-MIST-100',
    slug: 'provence-cedar-indigo-linen-mist',
    title: 'Natural Room & Linen Mist',
    subtitle: 'Aromatherapy · 100ml',
    colorName: 'Wild Indigo',
    colorHex: '#3E5066',
    size: '100ml',
    priceCents: 49900,
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'wg-upsell-silk-mask',
    productId: 'wg-prod-sleep-mask',
    variantId: 'wg-var-mask-sage',
    variantSku: 'WG-SLK-MASK-SAGE',
    slug: 'ahimsa-silk-sleep-eye-mask',
    title: 'Pure Silk Sleeping Mask',
    subtitle: '100% Mulberry Silk',
    colorName: 'Sage Green',
    colorHex: '#4E604A',
    size: 'One Size',
    priceCents: 59900,
    imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=400&q=80',
  },
];

export function CartUpsellCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const { addItem, items } = useCartStore();

  const handleAddUpsell = (item: UpsellItem) => {
    addItem({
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
      quantity: 1,
    });

    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 2500);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % UPSELL_PRODUCTS.length);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + UPSELL_PRODUCTS.length) % UPSELL_PRODUCTS.length);
  };

  const product = UPSELL_PRODUCTS[activeIndex];
  const isAlreadyInCart = items.some((i) => i.variantId === product.variantId);
  const isJustAdded = addedIds[product.id];
  const formattedPrice = formatINR(product.priceCents);

  return (
    <div className="pt-2 pb-1">
      <div className="p-4 rounded-2xl bg-white dark:bg-[#1d231e] border border-stone-200 dark:border-stone-800 shadow-xs space-y-3">
        {/* Header with Slider Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Customers Also Bought</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              className="p-1 rounded-full text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              aria-label="Previous recommendation"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] text-stone-600 dark:text-stone-400 font-mono font-medium">
              {activeIndex + 1}/{UPSELL_PRODUCTS.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="p-1 rounded-full text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              aria-label="Next recommendation"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel Single Slide */}
        <div className="flex items-center gap-3">
          <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 shrink-0">
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              sizes="60px"
              className="object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-50 truncate">
              {product.title}
            </h5>
            <p className="text-xs text-stone-600 dark:text-stone-400 truncate">{product.subtitle}</p>
            <span className="text-xs font-bold font-mono text-stone-900 dark:text-stone-100 mt-0.5 block">
              {formattedPrice}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleAddUpsell(product)}
            disabled={isAlreadyInCart || isJustAdded}
            className={`p-2.5 rounded-xl text-xs font-semibold transition-all duration-200 shrink-0 cursor-pointer ${
              isJustAdded
                ? 'bg-emerald-700 text-white'
                : isAlreadyInCart
                ? 'bg-stone-200 dark:bg-stone-800 text-stone-500 cursor-not-allowed'
                : 'bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-stone-200 text-stone-50 dark:text-stone-900'
            }`}
            aria-label={`Add ${product.title} to cart`}
          >
            {isJustAdded ? (
              <Check className="w-4 h-4" />
            ) : isAlreadyInCart ? (
              <span className="text-[10px] px-1 font-semibold uppercase">In Cart</span>
            ) : (
              <Plus className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
