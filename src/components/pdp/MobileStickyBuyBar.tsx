'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Sparkles, Check } from 'lucide-react';
import { SeedVariant } from '../../db/seed';
import { useCartStore } from '../../lib/cartStore';

interface MobileStickyBuyBarProps {
  productId?: string;
  slug?: string;
  title: string;
  selectedVariant: SeedVariant;
  targetButtonId?: string;
}

export function MobileStickyBuyBar({
  productId,
  slug,
  title,
  selectedVariant,
  targetButtonId = 'pdp-add-to-bag',
}: MobileStickyBuyBarProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [addedRecently, setAddedRecently] = useState(false);
  const { addItem } = useCartStore();

  useEffect(() => {
    const targetElement = document.getElementById(targetButtonId);
    if (!targetElement) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar only when primary button scrolls above the viewport
        const isAboveViewport = entry.boundingClientRect.top < 0;
        setIsVisible(!entry.isIntersecting && isAboveViewport);
      },
      {
        threshold: 0,
        rootMargin: '0px',
      }
    );

    observer.observe(targetElement);
    return () => observer.disconnect();
  }, [targetButtonId]);

  const handleQuickAdd = () => {
    setIsAdding(true);
    addItem({
      productId: productId || selectedVariant.id,
      slug: slug || '',
      title,
      variantId: selectedVariant.id,
      variantSku: selectedVariant.sku,
      colorName: selectedVariant.colorName,
      colorHex: selectedVariant.colorHex,
      size: selectedVariant.size,
      priceCents: selectedVariant.priceCents,
      imageUrl: selectedVariant.imageUrl,
    });
    setTimeout(() => {
      setIsAdding(false);
      setAddedRecently(true);
      setTimeout(() => setAddedRecently(false), 2500);
    }, 300);
  };

  const formattedPrice = `$${(selectedVariant.priceCents / 100).toFixed(2)}`;

  return (
    <div
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-sand/95 dark:bg-obsidian/95 backdrop-blur-lg border-t border-stone-200/90 dark:border-stone-800/90 shadow-2xl transition-transform duration-300 ease-out px-4 py-3 pb-5 ${
        isVisible ? 'translate-y-0' : 'translate-y-full pointer-events-none'
      }`}
    >
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        {/* Product Micro Preview */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-sand-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shrink-0">
            <Image
              src={selectedVariant.imageUrl}
              alt={title}
              fill
              sizes="50px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-serif text-stone-900 dark:text-stone-100 truncate font-medium">
              {title}
            </h4>
            <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400">
              <span>{selectedVariant.colorName}</span>
              <span>·</span>
              <span className="font-semibold text-stone-700 dark:text-stone-300">
                {selectedVariant.size}
              </span>
              <span>·</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {formattedPrice}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isAdding || selectedVariant.quantityAvailable <= 0}
          className={`shrink-0 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all shadow-md focus:outline-none ${
            addedRecently
              ? 'bg-sage text-white'
              : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-sage'
          }`}
        >
          {addedRecently ? (
            <>
              <Check className="w-3.5 h-3.5 text-white" />
              <span>Added</span>
            </>
          ) : isAdding ? (
            <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
