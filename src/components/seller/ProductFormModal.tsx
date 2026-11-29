'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Sparkles } from 'lucide-react';
import { SeedProduct } from '@/db/seed';
import { MarketplaceCategory } from '@/lib/marketplaceStore';

export interface VariantDraft {
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceRupees: number;
  compareAtPriceRupees?: number;
  quantityAvailable: number;
  imageUrl: string;
}

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  categories: MarketplaceCategory[];
  editingProduct?: SeedProduct | null;
  apiEndpoint: string; // '/api/artisan/products' or '/api/admin/products'
  isAdmin?: boolean;
}

const PRESET_IMAGES = [
  {
    label: 'Silk Dress / Robe',
    url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Soft Knitwear',
    url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Skincare Serum',
    url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Silk Scarf',
    url: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1200&q=85',
  },
  {
    label: 'Linen Home',
    url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=85',
  },
];

export function ProductFormModal({
  open,
  onClose,
  onSaved,
  categories,
  editingProduct,
  apiEndpoint,
  isAdmin = false,
}: ProductFormModalProps) {
  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('silk');
  const [description, setDescription] = useState('');
  const [terroirOrigin, setTerroirOrigin] = useState('100% Pure & Handcrafted');
  const [fabricDetails, setFabricDetails] = useState('100% Pure Natural Fabric. Skin-safe non-toxic dyes.');
  const [careGuide, setCareGuide] = useState('Gentle hand wash in cold water or dry clean.');
  const [badge, setBadge] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [variants, setVariants] = useState<VariantDraft[]>([
    {
      sku: '',
      colorName: 'Sage Green',
      colorHex: '#4E604A',
      size: 'M',
      priceRupees: 2499,
      compareAtPriceRupees: 2999,
      quantityAvailable: 20,
      imageUrl: PRESET_IMAGES[0].url,
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingProduct) {
      setTitle(editingProduct.title);
      setCategorySlug(editingProduct.categorySlug);
      setDescription(editingProduct.description);
      setTerroirOrigin(editingProduct.terroirOrigin);
      setFabricDetails(editingProduct.fabricDetails);
      setCareGuide(editingProduct.careGuide || '');
      setBadge(editingProduct.badge || '');
      setIsFeatured(editingProduct.isFeatured);
      setIsPublished(editingProduct.isPublished);
      setVariants(
        editingProduct.variants.map((v) => ({
          sku: v.sku,
          colorName: v.colorName,
          colorHex: v.colorHex,
          size: v.size,
          priceRupees: Math.round(v.priceCents / 100),
          compareAtPriceRupees: v.compareAtPriceCents
            ? Math.round(v.compareAtPriceCents / 100)
            : undefined,
          quantityAvailable: v.quantityAvailable,
          imageUrl: v.imageUrl,
        }))
      );
    } else {
      setTitle('');
      setCategorySlug(categories[0]?.slug || 'silk');
      setDescription('');
      setTerroirOrigin('100% Pure & Handcrafted');
      setFabricDetails('100% Pure Natural Fabric. Skin-safe non-toxic dyes.');
      setCareGuide('Gentle hand wash in cold water or dry clean.');
      setBadge('New Arrival');
      setIsFeatured(false);
      setIsPublished(true);
      setVariants([
        {
          sku: '',
          colorName: 'Sage Green',
          colorHex: '#4E604A',
          size: 'M',
          priceRupees: 2499,
          compareAtPriceRupees: 2999,
          quantityAvailable: 20,
          imageUrl: PRESET_IMAGES[0].url,
        },
      ]);
    }
    setError(null);
  }, [editingProduct, open, categories]);

  if (!open) return null;

  const updateVariant = (idx: number, patch: Partial<VariantDraft>) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  };

  const addVariantRow = () => {
    const base = variants[variants.length - 1] || variants[0];
    setVariants((prev) => [
      ...prev,
      {
        sku: '',
        colorName: base.colorName,
        colorHex: base.colorHex,
        size: 'L',
        priceRupees: base.priceRupees,
        compareAtPriceRupees: base.compareAtPriceRupees,
        quantityAvailable: 15,
        imageUrl: base.imageUrl,
      },
    ]);
  };

  const removeVariantRow = (idx: number) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const method = editingProduct ? 'PATCH' : 'POST';
      const payload = {
        ...(editingProduct ? { id: editingProduct.id } : {}),
        title,
        categorySlug,
        description,
        terroirOrigin,
        fabricDetails,
        careGuide,
        badge,
        isFeatured,
        isPublished,
        variants,
      };

      const res = await fetch(apiEndpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save product.');
        setSubmitting(false);
        return;
      }

      onSaved(
        data.message ||
          (editingProduct ? 'Product updated successfully.' : 'Product created successfully.')
      );
      onClose();
    } catch {
      setError('Network error while saving product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-3xl my-8 p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-[var(--wg-border-subtle)] pb-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-[var(--wg-accent-sage)] font-bold inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {editingProduct ? 'Edit Listing' : 'Add New Product'}
            </span>
            <h3 className="font-serif text-2xl text-[var(--wg-text-primary)] font-normal mt-0.5">
              {editingProduct ? editingProduct.title : 'Create Product & Variants'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                Product Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Banarasi Pure Silk Kurta Set"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                Category *
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
              Product Description *
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Clear customer-friendly description covering fabric feel, fit, and occasion..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                Fabric / Material Details *
              </label>
              <input
                type="text"
                required
                value={fabricDetails}
                onChange={(e) => setFabricDetails(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                Care Instructions
              </label>
              <input
                type="text"
                value={careGuide}
                onChange={(e) => setCareGuide(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div>
              <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                Quality / Highlight Tag
              </label>
              <input
                type="text"
                value={terroirOrigin}
                onChange={(e) => setTerroirOrigin(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                Badge (e.g. Bestseller, New)
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)]"
              />
            </div>

            <div className="flex items-center gap-4 pt-4">
              <label className="flex items-center gap-2 text-xs text-[var(--wg-text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <span>Published</span>
              </label>
              {isAdmin && (
                <label className="flex items-center gap-2 text-xs text-[var(--wg-text-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  <span>Featured</span>
                </label>
              )}
            </div>
          </div>

          {/* Variants Matrix */}
          <div className="space-y-3 pt-2 border-t border-[var(--wg-border-subtle)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--wg-text-primary)]">
                Variants, INR Pricing &amp; Stock ({variants.length})
              </span>
              <button
                type="button"
                onClick={addVariantRow}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-medium hover:bg-[var(--wg-accent-sage)] hover:text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Size / Color Variant
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] space-y-3"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 items-end">
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        Color
                      </label>
                      <input
                        type="text"
                        required
                        value={v.colorName}
                        onChange={(e) => updateVariant(idx, { colorName: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        Size
                      </label>
                      <input
                        type="text"
                        required
                        value={v.size}
                        onChange={(e) => updateVariant(idx, { size: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        Price (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={v.priceRupees}
                        onChange={(e) => updateVariant(idx, { priceRupees: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        MRP (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={v.compareAtPriceRupees || ''}
                        onChange={(e) =>
                          updateVariant(idx, {
                            compareAtPriceRupees: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        Stock Qty
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={v.quantityAvailable}
                        onChange={(e) =>
                          updateVariant(idx, { quantityAvailable: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="color"
                        value={v.colorHex}
                        onChange={(e) => updateVariant(idx, { colorHex: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                        title="Swatch Color"
                      />
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        Image URL (HTTPS)
                      </label>
                      <input
                        type="url"
                        required
                        value={v.imageUrl}
                        onChange={(e) => updateVariant(idx, { imageUrl: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[var(--wg-text-muted)] block mb-1">
                        Quick Photo Preset
                      </label>
                      <div className="flex flex-wrap gap-1">
                        {PRESET_IMAGES.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => updateVariant(idx, { imageUrl: preset.url })}
                            className="px-2 py-1 rounded bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-[10px] hover:border-[var(--wg-accent-sage)]"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[var(--wg-border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-xs font-medium text-[var(--wg-text-secondary)] hover:bg-[var(--wg-bg-subtle)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-full bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm"
            >
              {submitting
                ? 'Saving...'
                : editingProduct
                ? 'Save Changes'
                : isAdmin
                ? 'Create & Publish Product'
                : 'Submit Product for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
