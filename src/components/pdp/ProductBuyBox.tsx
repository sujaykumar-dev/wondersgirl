'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Star,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Minus,
  Plus,
  Check,
  Heart,
  Zap,
  X,
  Ruler,
} from 'lucide-react';
import { SeedProduct, SeedVariant } from '@/db/seed';
import { useCartStore } from '@/lib/cartStore';
import { useWishlistStore } from '@/lib/wishlistStore';
import { formatINR } from '@/lib/formatters';

interface ProductBuyBoxProps {
  product: SeedProduct;
  selectedVariant?: SeedVariant;
  onVariantChange?: (variant: SeedVariant) => void;
  onColorSelect?: () => void;
}

export function ProductBuyBox({
  product,
  selectedVariant: propSelectedVariant,
  onVariantChange,
  onColorSelect,
}: ProductBuyBoxProps) {
  const router = useRouter();
  const [internalVariant, setInternalVariant] = useState<SeedVariant>(product.variants[0]);
  const selectedVariant = propSelectedVariant || internalVariant;
  const updateVariant = (v: SeedVariant) => {
    if (onVariantChange) {
      onVariantChange(v);
    } else {
      setInternalVariant(v);
    }
  };

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [addedRecently, setAddedRecently] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const { addItem: addCartItem } = useCartStore();
  const { toggleItem: toggleWishlistStore, hasItem: isWishlistedStore } = useWishlistStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isWishlisted = mounted ? isWishlistedStore(product.id) : false;

  const toggleWishlist = () => {
    toggleWishlistStore(product);
  };

  const handleBuyNow = () => {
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
    router.push('/checkout');
  };

  // Group unique colors
  const uniqueColors = product.variants.reduce((acc, variant) => {
    if (!acc.some((c) => c.name === variant.colorName)) {
      acc.push({
        name: variant.colorName,
        hex: variant.colorHex,
      });
    }
    return acc;
  }, [] as Array<{ name: string; hex: string }>);

  // Group available sizes for currently selected color
  const availableSizesForColor = product.variants
    .filter((v) => v.colorName === selectedVariant.colorName)
    .map((v) => ({
      size: v.size,
      variant: v,
      inStock: v.quantityAvailable > 0,
      qty: v.quantityAvailable,
    }));

  const handleColorClick = (colorName: string) => {
    // Find variant with the same size if possible, or fallback to first of that color
    const match =
      product.variants.find(
        (v) => v.colorName === colorName && v.size === selectedVariant.size
      ) || product.variants.find((v) => v.colorName === colorName);

    if (match) {
      updateVariant(match);
      if (onColorSelect) onColorSelect();
    }
  };

  const handleSizeClick = (variant: SeedVariant) => {
    updateVariant(variant);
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

  const formattedPrice = formatINR(selectedVariant.priceCents);
  const formattedComparePrice = selectedVariant.compareAtPriceCents
    ? formatINR(selectedVariant.compareAtPriceCents)
    : null;
  const lineTotalPrice = formatINR(selectedVariant.priceCents * quantity);

  return (
    <div className="space-y-6">
      {/* Category & SKU Stamp */}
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
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('customer-reviews');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              } else {
                setReviewsOpen(true);
              }
            }}
            className="text-stone-500 dark:text-stone-400 underline hover:text-sage transition-colors text-left"
          >
            Read Customer Reviews &amp; Photos
          </button>
        </div>
      </div>

      {/* Pricing & Indian Payment Modes */}
      <div className="p-4 rounded-2xl bg-sand-100/70 dark:bg-stone-900/70 border border-stone-200/70 dark:border-stone-800/80 space-y-2.5">
        <div className="flex items-baseline gap-3">
          <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 font-mono">
            {formattedPrice}
          </span>
          {formattedComparePrice && (
            <span className="text-lg line-through text-stone-400 font-normal font-mono">
              {formattedComparePrice}
            </span>
          )}
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Taxes included · Free Delivery above ₹999
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 font-sans pt-1 border-t border-stone-200/50 dark:border-stone-800/60">
          <span>Pay with:</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] tracking-wide uppercase">
            UPI (GPay / PhonePe)
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-bold text-[10px] tracking-wide uppercase">
            Cards &amp; NetBanking
          </span>
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px] tracking-wide uppercase">
            Cash on Delivery
          </span>
        </div>
      </div>

      {/* Description Snippet */}
      <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
        {product.description}
      </p>

      {/* Color Selection Swatches */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
            Select Color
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
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block px-2 py-1 rounded bg-black/80 text-white text-[10px] whitespace-nowrap pointer-events-none z-20">
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Selection Pills */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
            Select Size
          </span>
          <button
            type="button"
            onClick={() => setSizeChartOpen(true)}
            className="text-xs text-sage dark:text-sage-light hover:underline font-medium"
          >
            Size Chart
          </button>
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

      {/* Live Stock Counter Badge */}
      <div className="pt-1">
        {selectedVariant.quantityAvailable <= 5 ? (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-clay/10 text-clay dark:text-clay-light border border-clay/20 text-xs font-medium animate-pulse">
            <span className="w-2 h-2 rounded-full bg-clay" />
            <span>Hurry! Only {selectedVariant.quantityAvailable} units remaining</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sage/10 text-sage dark:text-sage-light border border-sage/20 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-sage" />
            <span>In Stock · Ready for immediate dispatch</span>
          </div>
        )}
      </div>

      {/* Quantity & CTA Buttons */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-3">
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

          {/* Primary Add to Cart Button */}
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
                <span>Added to Cart</span>
              </>
            ) : isAdding ? (
              <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>
                  Add to Cart · {lineTotalPrice}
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

        {/* Buy Now Button */}
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={selectedVariant.quantityAvailable <= 0}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold text-xs uppercase tracking-wider bg-emerald-700 hover:bg-emerald-800 text-white transition-all shadow-sm focus:outline-none"
        >
          <Zap className="w-4 h-4 fill-current text-amber-300" />
          <span>Buy Now · Direct Checkout</span>
        </button>
      </div>

      {/* Trust & Guarantee Strip */}
      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-stone-200/80 dark:border-stone-800 text-[11px] text-stone-600 dark:text-stone-400">
        <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-sand-50 dark:bg-stone-900/50">
          <Truck className="w-4 h-4 text-sage" />
          <span className="font-medium">Free Delivery &gt; ₹999</span>
        </div>
        <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-sand-50 dark:bg-stone-900/50">
          <RotateCcw className="w-4 h-4 text-sage" />
          <span className="font-medium">Easy 7-Day Returns</span>
        </div>
        <div className="flex flex-col items-center text-center gap-1.5 p-2 rounded-xl bg-sand-50 dark:bg-stone-900/50">
          <ShieldCheck className="w-4 h-4 text-sage" />
          <span className="font-medium">100% Authentic Quality</span>
        </div>
      </div>

      {/* Size Chart Modal */}
      {sizeChartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--wg-border-subtle)]">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-[var(--wg-accent-sage)]" />
                <h3 className="font-serif text-xl font-normal text-[var(--wg-text-primary)]">
                  Standard Sizing Guide (India)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[var(--wg-text-secondary)]">
              All dimensions in inches (and cm). For relaxed loungewear, we recommend your usual size or one size up for oversized drape.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)] font-semibold">
                    <th className="py-2 px-2">Size</th>
                    <th className="py-2 px-2">Bust / Chest</th>
                    <th className="py-2 px-2">Waist</th>
                    <th className="py-2 px-2">Hip</th>
                    <th className="py-2 px-2">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--wg-border-subtle)] text-[var(--wg-text-primary)]">
                  <tr>
                    <td className="py-2 px-2 font-bold">XS (32)</td>
                    <td className="py-2 px-2">32&quot; (81cm)</td>
                    <td className="py-2 px-2">26&quot; (66cm)</td>
                    <td className="py-2 px-2">35&quot; (89cm)</td>
                    <td className="py-2 px-2">46&quot; (117cm)</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold">S (34)</td>
                    <td className="py-2 px-2">34&quot; (86cm)</td>
                    <td className="py-2 px-2">28&quot; (71cm)</td>
                    <td className="py-2 px-2">37&quot; (94cm)</td>
                    <td className="py-2 px-2">47&quot; (119cm)</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold">M (36)</td>
                    <td className="py-2 px-2">36&quot; (91cm)</td>
                    <td className="py-2 px-2">30&quot; (76cm)</td>
                    <td className="py-2 px-2">39&quot; (99cm)</td>
                    <td className="py-2 px-2">48&quot; (122cm)</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold">L (38)</td>
                    <td className="py-2 px-2">38&quot; (96cm)</td>
                    <td className="py-2 px-2">32&quot; (81cm)</td>
                    <td className="py-2 px-2">41&quot; (104cm)</td>
                    <td className="py-2 px-2">49&quot; (124cm)</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-bold">XL (40)</td>
                    <td className="py-2 px-2">40&quot; (101cm)</td>
                    <td className="py-2 px-2">34&quot; (86cm)</td>
                    <td className="py-2 px-2">43&quot; (109cm)</td>
                    <td className="py-2 px-2">50&quot; (127cm)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => setSizeChartOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Close Size Guide
            </button>
          </div>
        </div>
      )}

      {/* Customer Reviews Modal */}
      {reviewsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--wg-border-subtle)]">
              <div>
                <h3 className="font-serif text-xl font-normal text-[var(--wg-text-primary)]">
                  Customer Reviews
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-amber-500 mt-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                  <span className="font-bold text-stone-700 dark:text-stone-300 ml-1">4.9 / 5.0</span>
                  <span className="text-stone-400">· (48 ratings)</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewsOpen(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 divide-y divide-[var(--wg-border-subtle)]">
              <div className="pt-2 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--wg-text-primary)]">Meera K. (Bengaluru)</span>
                  <span className="text-[10px] text-emerald-600 font-medium">✓ Verified Purchase</span>
                </div>
                <p className="text-[var(--wg-text-secondary)]">
                  &quot;The silk quality is genuine pure mulberry silk. The drape is so flattering and it feels feather-light. Arrived in 3 days!&quot;
                </p>
              </div>

              <div className="pt-2 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--wg-text-primary)]">Pooja S. (Mumbai)</span>
                  <span className="text-[10px] text-emerald-600 font-medium">✓ Verified Purchase</span>
                </div>
                <p className="text-[var(--wg-text-secondary)]">
                  &quot;Loved the color and the packaging. Fits true to Indian sizing. Very happy with the seamless UPI payment process.&quot;
                </p>
              </div>

              <div className="pt-2 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--wg-text-primary)]">Ananya D. (New Delhi)</span>
                  <span className="text-[10px] text-emerald-600 font-medium">✓ Verified Purchase</span>
                </div>
                <p className="text-[var(--wg-text-secondary)]">
                  &quot;Exceeded expectations! Beautiful breathable fabric, natural dye with zero synthetic smell. Worth every rupee.&quot;
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReviewsOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Close Reviews
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
