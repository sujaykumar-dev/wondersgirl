'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  Leaf,
  Layers,
  AlertTriangle,
  RefreshCw,
  Plus,
  CheckCircle2,
  Lock,
  ArrowRight,
  ExternalLink,
  Info,
} from 'lucide-react';
import { initialProducts, SeedProduct, SeedVariant } from '@/db/seed';

export default function ArtisanPortalPage() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    name: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<SeedProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<SeedProduct | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<SeedVariant | null>(null);
  const [addedQty, setAddedQty] = useState(10);
  const [harvestNotes, setHarvestNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Load current session
  const loadUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.authenticated && data.user) {
        setCurrentUser(data.user);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  // Filter products by artisan scope:
  // If user is artisan_vendor, only show products where vendorId === user.id
  // If super_admin, show all
  useEffect(() => {
    if (!currentUser) {
      setProducts([]);
      return;
    }

    if (currentUser.role === 'super_admin') {
      setProducts(initialProducts);
    } else if (currentUser.role === 'artisan_vendor') {
      const scoped = initialProducts.filter((p) => p.vendorId === currentUser.id);
      setProducts(scoped);
    } else {
      setProducts([]);
    }
  }, [currentUser]);

  const switchRole = async (role: string) => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/auth/demo-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (data.success) {
        await loadUser();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !selectedVariant) return;

    setSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/artisan/harvest-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          variantId: selectedVariant.id,
          addedHarvestQuantity: addedQty,
          terroirHarvestNotes: harvestNotes,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMessage({
          type: 'success',
          text: data.message,
        });
        // Update local variant quantity
        setProducts((prev) =>
          prev.map((p) => {
            if (p.id === selectedProduct.id) {
              return {
                ...p,
                variants: p.variants.map((v) =>
                  v.id === selectedVariant.id
                    ? { ...v, quantityAvailable: data.newQuantity }
                    : v
                ),
              };
            }
            return p;
          })
        );
        setSelectedVariant((prev) =>
          prev ? { ...prev, quantityAvailable: data.newQuantity } : null
        );
      } else {
        setStatusMessage({
          type: 'error',
          text: data.error || 'Failed to update harvest stock',
        });
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while submitting harvest update',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Test cross-vendor tampering probe (attempting to alter Andean alpaca as Elise)
  const handleTestTamper = async () => {
    setStatusMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/artisan/harvest-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: 'wg-prod-02', // Andean Alpaca Cardigan (assigned to Mateo)
          variantId: 'wg-var-02-s-noir',
          addedHarvestQuantity: 50,
          terroirHarvestNotes: 'Unauthorized tampering probe',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatusMessage({
          type: 'error',
          text: `🛡️ Defense Triggered [${res.status}]: ${data.error} (Security Violation Logged to Audit Trail)`,
        });
      } else {
        setStatusMessage({
          type: 'success',
          text: 'Tampering test completed.',
        });
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Request blocked by system',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[var(--wg-text-secondary)]">
          <RefreshCw className="w-5 h-5 animate-spin text-[var(--wg-accent-sage)]" />
          <span>Validating Artisan Credentials...</span>
        </div>
      </div>
    );
  }

  // Not authenticated or wrong role guard
  if (!currentUser || (currentUser.role !== 'artisan_vendor' && currentUser.role !== 'super_admin')) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Artisan Atelier Portal Restricted
          </h1>

          <p className="text-sm text-[var(--wg-text-secondary)] max-w-xl mx-auto leading-relaxed">
            In our hardened architecture (replacing legacy vulnerable WCFM plugins), vendor access is strictly isolated. You must authenticate as an approved artisan partner to access your assigned batch records.
          </p>

          <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] max-w-md mx-auto text-left text-xs space-y-2">
            <span className="font-semibold text-[var(--wg-text-primary)] block">
              Current Session:
            </span>
            <div className="text-[var(--wg-text-secondary)] font-mono">
              Status: {currentUser ? `Signed in as ${currentUser.email} (${currentUser.role})` : 'Unauthenticated Guest'}
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => switchRole('artisan_vendor')}
              className="px-6 py-3 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm"
            >
              Sign In as Artisan Élise (Provence Silk Loom)
            </button>

            <button
              onClick={() => switchRole('super_admin')}
              className="px-6 py-3 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-all shadow-sm"
            >
              Sign In as Super Admin Eleanor
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Atelier Bar & Quick Role Switcher */}
        <div className="p-4 sm:p-6 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--wg-accent-sage)] text-white flex items-center justify-center font-bold">
              🌿
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-medium text-[var(--wg-text-primary)]">
                  {currentUser.name}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[var(--wg-accent-clay)] text-white">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-xs text-[var(--wg-text-muted)]">
                {currentUser.email} · Provence Ahimsa Silk Cooperative
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--wg-text-muted)] font-medium">Test Switch:</span>
            <button
              onClick={() => switchRole('artisan_vendor')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                currentUser.role === 'artisan_vendor'
                  ? 'bg-[var(--wg-accent-sage)] text-white border-[var(--wg-accent-sage)]'
                  : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] border-[var(--wg-border-subtle)]'
              }`}
            >
              Artisan Elise
            </button>
            <button
              onClick={() => switchRole('super_admin')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                currentUser.role === 'super_admin'
                  ? 'bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] border-[var(--wg-text-primary)]'
                  : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] border-[var(--wg-border-subtle)]'
              }`}
            >
              Super Admin
            </button>
            <button
              onClick={() => switchRole('patron')}
              className="px-3 py-1.5 rounded-lg border bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] border-[var(--wg-border-subtle)] hover:text-[var(--wg-text-primary)]"
            >
              Customer
            </button>
          </div>
        </div>

        {/* Security Isolation Notice */}
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-900 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>Hardened RBAC Active:</strong> Unlike legacy WordPress/WCFM plugins, this portal executes zero PHP, forbids dynamic uploads, and isolates artisan actions strictly to assigned products.
            </span>
          </div>

          {currentUser.role === 'artisan_vendor' && (
            <button
              onClick={handleTestTamper}
              disabled={submitting}
              className="px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-[11px] font-semibold border border-amber-300 dark:border-amber-700 shrink-0 transition-colors"
            >
              Simulate Cross-Vendor Tamper Probe
            </button>
          )}
        </div>

        {/* Status Alert Banner */}
        {statusMessage && (
          <div
            className={`p-4 rounded-2xl text-xs font-medium flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-300'
                : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200 border border-rose-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Scoped Products Grid */}
        <div className="space-y-6">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
                Assigned Harvest Catalog ({products.length} Products)
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                {currentUser.role === 'super_admin'
                  ? 'All Store Products (Super Admin View)'
                  : 'Your Assigned Artisan Looms & Apothecary'}
              </h2>
            </div>
            <span className="text-xs text-[var(--wg-text-muted)] font-mono">
              Role: {currentUser.role}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-6 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="relative w-24 h-28 rounded-2xl overflow-hidden shrink-0 border border-[var(--wg-border-subtle)]">
                      <Image
                        src={product.variants[0]?.imageUrl || ''}
                        alt={product.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-bold">
                          {product.categoryName}
                        </span>
                        {product.badge && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-clay)] border border-[var(--wg-border-subtle)]">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium leading-tight mt-1 truncate">
                        {product.title}
                      </h3>
                      <p className="text-xs text-[var(--wg-text-muted)] mt-1">
                        Terroir: {product.terroirOrigin}
                      </p>
                      <div className="text-xs font-semibold text-[var(--wg-text-primary)] mt-2">
                        Retail Price: ${(product.variants[0]?.priceCents / 100).toFixed(2)}{' '}
                        <span className="text-[10px] font-normal text-[var(--wg-text-muted)]">
                          (Price locked to Super Admin)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Variant Stock Matrix */}
                  <div className="space-y-2 pt-2 border-t border-[var(--wg-border-subtle)]">
                    <span className="text-[11px] font-semibold text-[var(--wg-text-secondary)] uppercase tracking-wider block">
                      Live Harvest Stock by Variant:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {product.variants.map((v) => {
                        const isLow = v.quantityAvailable <= 5;
                        return (
                          <div
                            key={v.id}
                            className="p-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-[var(--wg-text-primary)]">
                                {v.colorName} / {v.size}
                              </span>
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: v.colorHex }}
                              />
                            </div>
                            <div className="mt-2 flex items-baseline justify-between text-xs">
                              <span
                                className={`font-mono font-bold ${
                                  isLow ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'
                                }`}
                              >
                                {v.quantityAvailable} units
                              </span>
                              <span className="text-[10px] text-[var(--wg-text-muted)] font-mono">
                                {v.sku}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Restock Trigger Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProduct(product);
                      setSelectedVariant(product.variants[0]);
                      setStatusMessage(null);
                    }}
                    className="w-full py-2.5 rounded-full bg-[var(--wg-bg-subtle)] hover:bg-[var(--wg-accent-sage)] hover:text-white text-[var(--wg-text-primary)] text-xs font-semibold tracking-wider transition-all border border-[var(--wg-border-subtle)] flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Log Batch Harvest Restock</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal / Dialog for Restocking */}
        {selectedProduct && selectedVariant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-2xl space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[var(--wg-accent-sage)] font-bold">
                    Harvest Stock Submission
                  </span>
                  <h3 className="font-serif text-2xl text-[var(--wg-text-primary)] font-normal mt-0.5">
                    {selectedProduct.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="p-2 rounded-full hover:bg-[var(--wg-bg-subtle)] text-[var(--wg-text-muted)]"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRestock} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                    Select Target Variant / Loom Batch:
                  </label>
                  <select
                    value={selectedVariant.id}
                    onChange={(e) => {
                      const v = selectedProduct.variants.find((v) => v.id === e.target.value);
                      if (v) setSelectedVariant(v);
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)]"
                  >
                    {selectedProduct.variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.colorName} · Size {v.size} (Current: {v.quantityAvailable} units) — {v.sku}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                    Units Added from New Harvest Batch:
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="1"
                      max="500"
                      value={addedQty}
                      onChange={(e) => setAddedQty(Number(e.target.value))}
                      className="w-32 px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-sm font-mono text-[var(--wg-text-primary)] focus:outline-none"
                    />
                    <div className="flex gap-1.5">
                      {[5, 10, 25, 50].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setAddedQty(num)}
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--wg-bg-subtle)] text-xs font-mono hover:bg-[var(--wg-accent-sage)] hover:text-white transition-colors"
                        >
                          +{num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                    Terroir Provenance & Harvest Notes:
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Summer 2026 Solar Vat Curing. Natural madder dye harvested from Apt basin. Passed GOTS tensile audit."
                    value={harvestNotes}
                    onChange={(e) => setHarvestNotes(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)] placeholder-[var(--wg-text-muted)] focus:outline-none"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="px-5 py-2.5 rounded-full text-xs font-medium text-[var(--wg-text-secondary)] hover:bg-[var(--wg-bg-subtle)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-full bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-sm"
                  >
                    {submitting ? 'Submitting...' : 'Commit Harvest Stock'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
