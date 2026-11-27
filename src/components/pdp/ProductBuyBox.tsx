'use client';

import React, { useState, useMemo } from 'react';
import { Heart, ShieldCheck, Truck, RotateCcw, Sparkles, Check, Star, Minus, Plus } from 'lucide-react';
import { SeedProduct, SeedVariant } from '../../db/seed';
import { useWishlistStore } from '../../lib/wishlistStore';
import { useCartStore } from '../../lib/cartStore';

interface ProductBuyBoxProps {
  product: SeedProduct;
  selectedVariant: SeedVariant;
  onVariantChange: (variant: SeedVariant) => void;
  onColorSelect?: (colorName: string) => void;
}

export function ProductBuyBox({
  product,
  selectedVariant,
  onVariantChange,
  onColorSelect,
}: ProductBuyBoxProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [addedRecently, setAddedRecently] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { toggleItem, hasItem } = useWishlistStore();
  const { addItem: addCartItem } = useCartStore();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isWishlisted = mounted ? hasItem(product.id) : false;

  // Group unique colors from all variants
  const uniqueColors = useMemo(() => {
    const map = new Map<string, { name: string; hex: string; sampleVariant: SeedVariant }>();
    product.variants.forEach((v) => {
      if (!map.has(v.colorName)) {
        map.set(v.colorName, { name: v.colorName, hex: v.colorHex, sampleVariant: v });
      }
    });
    return Array.from(map.values());
  }, [product.variants]);

  // Available sizes for the currently selected color
  const availableSizesForColor = useMemo(() => {
    return product.variants
      .filter((v) => v.colorName === selectedVariant.colorName)
      .map((v) => ({
        size: v.size,
        variant: v,
        inStock: v.quantityAvailable > 0,
        qty: v.quantityAvailable,
      }));
  }, [product.variants, selectedVariant.colorName]);

  const handleColorClick = (colorName: string) => {
    // Find matching variant with same size if possible, or first available size for that color
    const matchSameSize = product.variants.find(
      (v) => v.colorName === colorName && v.size === selectedVariant.size
    );
    const targetVariant = matchSameSize || product.variants.find((v) => v.colorName === colorName);
    if (targetVariant) {
      onVariantChange(targetVariant);
      if (onColorSelect) {
        onColorSelect(colorName);
      }
    }
  };

  const handleSizeClick = (variant: SeedVariant) => {
    onVariantChange(variant);
  };

  const toggleWishlist = () => {
    toggleItem(product);
  };

  const handleAddToBag = () => {
    setIsAdding(true);
    addCartItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      variantId: selectedVariant.id,
      variantSku: selectedVariant.sku,
      colorName: selectedVariant.colorName,
      colorHex: selectedVariant.colorHex,
      size: selectedVariant.size,
      priceCents: selectedVariant.priceCents,
      imageUrl: selectedVariant.imageUrl,
      quantity,
      terroirOrigin: product.terroirOrigin,
    });
    setTimeout(() => {
      setIsAdding(false);
      setAddedRecently(true);
      setTimeout(() => setAddedRecently(false), 2500);
    }, 300);
  };

  // Klarna / Afterpay installment: (priceCents / 4 / 100)
  const installmentAmount = (selectedVariant.priceCents / 4 / 100).toFixed(2);
  const formattedPrice = `$${(selectedVariant.priceCents / 100).toFixed(2)}`;
  const formattedComparePrice = selectedVariant.compareAtPriceCents
    ? `$${(selectedVariant.compareAtPriceCents / 100).toFixed(2)}`
    : null;

  return (
    <div className="space-y-6">
      {/* Category & Terroir Stamp */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs uppercase tracking-widest font-semibold text-sage dark:text-sage-light">
          {product.categoryName}
        </span>
        <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">
          SKU: {selectedVariant.sku}
        </span>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 font-normal tracking-tight leading-tight">
          {product.title}
        </h1>

        {/* Rating and Social Proof */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center text-amber-500 gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-current" />
            ))}
          </div>
          <span className="font-medium text-stone-700 dark:text-stone-300">4.9 / 5.0</span>
          <span className="text-stone-400">·</span>
          <span className="text-stone-500 dark:text-stone-400 underline cursor-pointer hover:text-sage">
            38 Verified Patron Reviews
          </span>
        </div>
      </div>

      {/* Pricing & Installment Breakdown (PROD-04) */}
      <div className="p-4 rounded-2xl bg-sand-100/70 dark:bg-stone-900/70 border border-stone-200/70 dark:border-stone-800/80 space-y-2.5">
        <div className="flex items-baseline gap-3">
          <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            {formattedPrice}
          </span>
          {formattedComparePrice && (
            <span className="text-lg line-through text-stone-400 font-normal">
              {formattedComparePrice}
            </span>
          )}
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Taxes included · Free global freight &gt; $500
          </span>
        </div>

        {/* PROD-04: Klarna / Afterpay 4 interest-free installments */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 font-sans pt-1 border-t border-stone-200/50 dark:border-stone-800/60">
          <span>Or 4 interest-free payments of</span>
          <strong className="text-stone-900 dark:text-stone-100 font-semibold">
            ${installmentAmount}
          </strong>
          <span>with</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 font-bold text-[10px] tracking-wide uppercase">
            Klarna
          </span>
          <span>or</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold text-[10px] tracking-wide uppercase">
            Afterpay
          </span>
        </div>
      </div>

      {/* Description Snippet */}
      <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
        {product.description}
      </p>

      {/* PROD-02: Color Selection Swatches */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
            Color Terroir
          </span>
          <span className="text-stone-600 dark:text-stone-400 font-medium">
            {selectedVariant.colorName}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {uniqueColors.map((c) => {
            const isSelected = c.name === selectedVariant.colorName;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => handleColorClick(c.name)}
                className={`group relative p-1 rounded-full transition-all focus:outline-none ${
                  isSelected
                    ? 'ring-2 ring-sage dark:ring-sage-light ring-offset-2 ring-offset-sand dark:ring-offset-obsidian scale-110'
                    : 'hover:scale-105'
                }`}
                aria-label={`Select color ${c.name}`}
              >
                <span
                  className="block w-7 h-7 rounded-full shadow-inner border border-black/15 transition-transform"
                  style={{ backgroundColor: c.hex }}
                />
                {/* Tooltip on hover */}
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block px-2 py-1 rounded bg-black/80 text-white text-[10px] whitespace-nowrap pointer-events-none z-20">
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PROD-02: Size Selection Pills */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
            Select Size
          </span>
          <span className="text-xs text-sage dark:text-sage-light hover:underline cursor-pointer">
            View Size Ritual Guide
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {availableSizesForColor.map(({ size, variant, inStock, qty }) => {
            const isSelected = selectedVariant.id === variant.id;
            return (
              <button
                key={size}
                type="button"
                disabled={!inStock}
                onClick={() => handleSizeClick(variant)}
                className={`relative px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all focus:outline-none ${
                  isSelected
                    ? 'bg-sage text-white shadow-md ring-2 ring-sage/30'
                    : inStock
                    ? 'bg-sand-100 dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:border-sage border border-stone-200/80 dark:border-stone-800'
                    : 'bg-stone-100 dark:bg-stone-900 text-stone-400 dark:text-stone-600 border border-stone-200/50 line-through cursor-not-allowed opacity-50'
                }`}
                aria-label={`Select size ${size}${!inStock ? ' (Sold Out)' : ''}`}
              >
                {size}
                {qty > 0 && qty <= 5 && (
                  <span className="absolute -top-1.5 -right-1.5 w-2 h-2 rounded-full bg-clay ring-2 ring-sand dark:ring-obsidian" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* PROD-02: Live Stock Counter Badge */}
      <div className="pt-1">
        {selectedVariant.quantityAvailable <= 5 ? (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-clay/10 text-clay dark:text-clay-light border border-clay/20 text-xs font-medium animate-pulse">
            <span className="w-2 h-2 rounded-full bg-clay" />
            <span>Limited Harvest: Only {selectedVariant.quantityAvailable} units remaining</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sage/10 text-sage dark:text-sage-light border border-sage/20 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-sage" />
            <span>In Stock · Solar-cured batch ready for immediate dispatch</span>
          </div>
        )}
      </div>

      {/* Quantity & Add to Sanctuary Bag CTA */}
      <div className="flex items-center gap-3 pt-2">
        {/* Quantity Stepper */}
        <div className="flex items-center rounded-xl bg-sand-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-1">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            aria-label="Decrease quantity"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-8 text-center text-xs font-semibold text-stone-900 dark:text-stone-100">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => Math.min(selectedVariant.quantityAvailable, q + 1))
            }
            className="p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
            aria-label="Increase quantity"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Primary CTA Button (ID #pdp-add-to-bag for MobileStickyBuyBar) */}
        <button
          id="pdp-add-to-bag"
          type="button"
          onClick={handleAddToBag}
          disabled={isAdding || selectedVariant.quantityAvailable <= 0}
          className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-semibold text-sm tracking-wider uppercase transition-all duration-200 shadow-md focus:outline-none ${
            addedRecently
              ? 'bg-sage text-white scale-[0.99]'
              : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-sage dark:hover:bg-sage-light dark:hover:text-stone-900'
          }`}
        >
          {addedRecently ? (
            <>
              <Check className="w-4 h-4 text-white" />
              <span>Added to Bag</span>
            </>
          ) : isAdding ? (
            <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>
                Add to Sanctuary Bag · ${( (selectedVariant.priceCents * quantity) / 100 ).toFixed(2)}
              </span>
            </>
          )}
        </button>

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={toggleWishlist}
          className={`p-3.5 rounded-xl border transition-all focus:outline-none ${
            isWishlisted
              ? 'bg-clay/10 border-clay/30 text-clay'
              : 'bg-sand-100 dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:text-clay'
          }`}
          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Trust & Guarantee Strip */}
      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-stone-200/80 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400">
        <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-sand-50 dark:bg-stone-900/50">
          <Truck className="w-4 h-4 text-sage" />
          <span className="font-medium">Carbon-Neutral Freight</span>
        </div>
        <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-sand-50 dark:bg-stone-900/50">
          <RotateCcw className="w-4 h-4 text-sage" />
          <span className="font-medium">30-Day Mindful Returns</span>
        </div>
        <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-sand-50 dark:bg-stone-900/50">
          <ShieldCheck className="w-4 h-4 text-sage" />
          <span className="font-medium">100% GOTS Certified</span>
        </div>
      </div>
    </div>
  );
}
