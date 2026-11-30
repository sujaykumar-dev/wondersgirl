'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Check, Star } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { useWishlistStore } from '@/lib/wishlistStore';
import { useCartStore } from '@/lib/cartStore';
import { formatINR } from '@/lib/formatters';

interface ProductCardProps {
  product: SeedProduct;
  className?: string;
  onQuickAdd?: (variantId: string, size: string) => void;
}

export function ProductCard({ product, className = '', onQuickAdd }: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id || ''
  );
  const [mounted, setMounted] = useState(false);
  const [addedSize, setAddedSize] = useState<string | null>(null);

  const { toggleItem, hasItem } = useWishlistStore();
  const { addItem: addCartItem } = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isWishlisted = mounted ? hasItem(product.id) : false;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  // Extract unique sizes and color swatches
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const uniqueColors = product.variants.reduce((acc, variant) => {
    if (!acc.some((item) => item.colorHex === variant.colorHex)) {
      acc.push({
        id: variant.id,
        name: variant.colorName,
        colorHex: variant.colorHex,
      });
    }
    return acc;
  }, [] as Array<{ id: string; name: string; colorHex: string }>);

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();

    const matchingVariant =
      product.variants.find(
        (v) => v.size === size && v.colorHex === activeVariant.colorHex
      ) ||
      product.variants.find((v) => v.size === size) ||
      activeVariant;

    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1800);

    addCartItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      variantId: matchingVariant.id,
      variantSku: matchingVariant.sku,
      colorName: matchingVariant.colorName,
      colorHex: matchingVariant.colorHex,
      size,
      priceCents: matchingVariant.priceCents,
      imageUrl: matchingVariant.imageUrl,
      quantity: 1,
      terroirOrigin: product.terroirOrigin,
    });

    if (onQuickAdd) {
      onQuickAdd(matchingVariant.id, size);
    }
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(product);
  };

  const formattedPrice = formatINR(activeVariant.priceCents);
  const formattedComparePrice = activeVariant.compareAtPriceCents
    ? formatINR(activeVariant.compareAtPriceCents)
    : null;

  return (
    <div
      className={`group rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between ${className}`}
    >
      {/* Visual Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[var(--wg-bg-subtle)]">
        <Link href={`/products/${product.slug}`} className="relative block w-full h-full">
          {/* Primary Image */}
          <Image
            src={activeVariant.imageUrl}
            alt={product.title}
            fill
            className={`object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
              activeVariant.secondaryImageUrl ? 'group-hover:opacity-0' : ''
            }`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />

          {/* Secondary Hover Image */}
          {activeVariant.secondaryImageUrl && (
            <Image
              src={activeVariant.secondaryImageUrl}
              alt={`${product.title} - View 2`}
              fill
              className="object-cover absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-out scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          )}
        </Link>

        {/* Badge (e.g. Bestseller, Pure Silk) */}
        {product.badge && (
          <span className="absolute top-3 left-3 text-[10px] tracking-wider uppercase font-semibold px-2.5 py-1 rounded-full bg-[var(--wg-bg-surface)]/90 backdrop-blur-sm text-[var(--wg-text-primary)] border border-[var(--wg-border-subtle)] pointer-events-none shadow-xs">
            {product.badge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all shadow-xs ${
            isWishlisted
              ? 'bg-[var(--wg-accent-clay)] text-white'
              : 'bg-[var(--wg-bg-surface)]/80 text-[var(--wg-text-secondary)] hover:text-[var(--wg-accent-clay)] hover:bg-[var(--wg-bg-surface)]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Hover Quick-Add Size Pill Row */}
        <div className="absolute inset-x-3 bottom-3 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-1.5 p-2 rounded-2xl bg-[var(--wg-bg-surface)]/95 backdrop-blur-md shadow-lg border border-[var(--wg-border-subtle)]">
          <span className="text-[10px] uppercase font-bold text-[var(--wg-text-muted)] mr-1">
            Add Size:
          </span>
          {uniqueSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={(e) => handleQuickAdd(e, size)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                addedSize === size
                  ? 'bg-[var(--wg-accent-sage)] text-white'
                  : 'text-[var(--wg-text-primary)] hover:bg-[var(--wg-accent-sage)] hover:text-white'
              }`}
            >
              {addedSize === size ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Added</span>
                </>
              ) : (
                size
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Product Details Section */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            {/* Origin / Category Stamp */}
            <span className="text-[10px] tracking-wider uppercase font-medium text-[var(--wg-accent-clay)] truncate">
              {product.terroirOrigin}
            </span>

            {/* Myntra/Nykaa Style Rating Pill */}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-700/10 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold font-mono shrink-0">
              <span>{product.isFeatured ? '4.9' : '4.7'}</span>
              <Star className="w-2.5 h-2.5 fill-current" />
            </span>
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="font-serif text-lg text-[var(--wg-text-primary)] mt-1 font-normal group-hover:text-[var(--wg-accent-sage)] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--wg-border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-base font-semibold text-[var(--wg-text-primary)]">
              {formattedPrice}
            </span>
            {formattedComparePrice && (
              <span className="font-mono text-xs text-[var(--wg-text-muted)] line-through">
                {formattedComparePrice}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1.5">
            {uniqueColors.map((color) => {
              const isSelected = activeVariant.colorHex === color.colorHex;
              return (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setSelectedVariantId(color.id)}
                  title={color.name}
                  aria-label={`View in ${color.name}`}
                  className={`w-3.5 h-3.5 rounded-full border transition-all ${
                    isSelected
                      ? 'ring-2 ring-[var(--wg-accent-sage)] ring-offset-1 ring-offset-[var(--wg-bg-surface)] scale-110'
                      : 'border-black/10 dark:border-white/20 hover:scale-110'
                  }`}
                  style={{ backgroundColor: color.colorHex }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
