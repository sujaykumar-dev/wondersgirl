'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  Plus,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Star,
  Clock,
  FolderPlus,
} from 'lucide-react';
import { AdminNavBar } from '@/components/admin/AdminNavBar';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { ProductFormModal } from '@/components/seller/ProductFormModal';
import { SeedProduct } from '@/db/seed';
import { formatINR } from '@/lib/formatters';
import type { MarketplaceCategory } from '@/lib/marketplaceStore';

function AdminProductsInner() {
  const [products, setProducts] = useState<SeedProduct[]>([]);
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending_approval' | 'approved' | 'rejected'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SeedProduct | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    const res = await fetch('/api/admin/products');
    const data = await res.json();
    if (data.success) {
      setProducts(data.products || []);
      setCategories(data.categories || []);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleModerate = async (
    id: string,
    decision: 'approved' | 'rejected'
  ) => {
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        approvalStatus: decision,
        rejectionReason: decision === 'rejected' ? rejectReasons[id] || 'Incomplete specifications' : '',
        isPublished: decision === 'approved',
      }),
    });
    const data = await res.json();
    if (data.success) {
      setFeedback(`Product marked as ${decision}.`);
      await loadCatalog();
    }
  };

  const handleToggleFeatured = async (p: SeedProduct) => {
    await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: p.id, isFeatured: !p.isFeatured }),
    });
    await loadCatalog();
  };

  const handleDelete = async (p: SeedProduct) => {
    await fetch(`/api/admin/products?id=${encodeURIComponent(p.id)}`, { method: 'DELETE' });
    setFeedback(`Deleted product "${p.title}".`);
    await loadCatalog();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'create_category', name: newCategoryName }),
    });
    const data = await res.json();
    if (data.success) {
      setNewCategoryName('');
      setFeedback(`Added category "${data.category.name}".`);
      await loadCatalog();
    }
  };

  const filtered = products.filter((p) => {
    const st = p.approvalStatus || 'approved';
    return filter === 'all' || st === filter;
  });

  const pendingCount = products.filter((p) => p.approvalStatus === 'pending_approval').length;

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <AdminNavBar
          title="Catalog, Categories & Seller Moderation"
          subtitle="Approve or reject vendor-submitted listings, create store products, feature homepage drops, and manage categories."
        />

        {feedback && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
            {feedback}
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: `All Products (${products.length})` },
              { id: 'pending_approval', label: `Pending Review (${pendingCount})` },
              { id: 'approved', label: 'Approved' },
              { id: 'rejected', label: 'Rejected' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  filter === tab.id
                    ? 'bg-[var(--wg-accent-sage)] text-white'
                    : 'bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleCreateCategory} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="New category name..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-xs"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold inline-flex items-center gap-1 hover:border-[var(--wg-accent-sage)]"
              >
                <FolderPlus className="w-3.5 h-3.5" /> Add Category
              </button>
            </form>

            <button
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Create Product
            </button>
          </div>
        </div>

        {/* Product Catalog Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((p) => {
            const st = p.approvalStatus || 'approved';
            const totalStock = p.variants.reduce((sum, v) => sum + v.quantityAvailable, 0);
            return (
              <div
                key={p.id}
                className="p-5 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-4"
              >
                <div className="flex gap-4">
                  <div className="relative w-20 h-24 rounded-2xl overflow-hidden shrink-0 border border-[var(--wg-border-subtle)]">
                    <Image
                      src={p.variants[0]?.imageUrl || ''}
                      alt={p.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--wg-accent-clay)]">
                        {p.categoryName} · Seller: {p.vendorId || 'admin'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          st === 'approved'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : st === 'pending_approval'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {st === 'pending_approval' ? 'Pending Review' : st}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-medium truncate mt-0.5">{p.title}</h3>
                    <div className="text-xs text-[var(--wg-text-secondary)] mt-1">
                      Price: <strong className="font-mono">{formatINR(p.variants[0]?.priceCents)}</strong> ·{' '}
                      {p.variants.length} variants · Total stock: <strong>{totalStock}</strong>
                    </div>
                  </div>
                </div>

                {/* Moderation Controls if Pending */}
                {st === 'pending_approval' && (
                  <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                      <Clock className="w-3.5 h-3.5" /> Seller Product Awaiting Moderation
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        placeholder="Rejection reason (optional)"
                        value={rejectReasons[p.id] || ''}
                        onChange={(e) =>
                          setRejectReasons((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-[var(--wg-border-subtle)] text-xs"
                      />
                      <button
                        onClick={() => handleModerate(p.id, 'approved')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Publish
                      </button>
                      <button
                        onClick={() => handleModerate(p.id, 'rejected')}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-rose-700"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--wg-border-subtle)]">
                  <button
                    onClick={() => handleToggleFeatured(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 border ${
                      p.isFeatured
                        ? 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200'
                        : 'bg-[var(--wg-bg-subtle)] border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    {p.isFeatured ? 'Featured on Home' : 'Feature on Home'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setModalOpen(true);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p)}
                      className="px-3 py-1.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <ProductFormModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onSaved={async (msg) => {
            setFeedback(msg);
            await loadCatalog();
          }}
          categories={categories}
          editingProduct={editingProduct}
          apiEndpoint="/api/admin/products"
          isAdmin
        />
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <AdminAuthGate>
      {() => <AdminProductsInner />}
    </AdminAuthGate>
  );
}
