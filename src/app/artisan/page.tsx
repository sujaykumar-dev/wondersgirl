'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Leaf,
  Package,
  Plus,
  Edit3,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Truck,
  IndianRupee,
  Store,
  Clock,
  XCircle,
} from 'lucide-react';
import { SeedProduct, SeedVariant } from '@/db/seed';
import { formatINR } from '@/lib/formatters';
import { ProductFormModal } from '@/components/seller/ProductFormModal';
import type {
  MarketplaceCategory,
  VendorScopedOrder,
  VendorEarningsSummary,
  VendorProfile,
} from '@/lib/marketplaceStore';

type SellerTab = 'products' | 'orders' | 'payouts' | 'settings';

export default function ArtisanVendorPortalPage() {
  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    name: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SellerTab>('products');

  // Seller data states
  const [products, setProducts] = useState<SeedProduct[]>([]);
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [orders, setOrders] = useState<VendorScopedOrder[]>([]);
  const [earnings, setEarnings] = useState<VendorEarningsSummary | null>(null);
  const [profile, setProfile] = useState<VendorProfile | null>(null);

  // Modals & forms
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SeedProduct | null>(null);
  const [restockProduct, setRestockProduct] = useState<SeedProduct | null>(null);
  const [restockVariant, setRestockVariant] = useState<SeedVariant | null>(null);
  const [addedQty, setAddedQty] = useState(10);
  const [restockNotes, setRestockNotes] = useState('');

  // Order fulfillment tracking inputs keyed by orderId
  const [trackingInputs, setTrackingInputs] = useState<
    Record<string, { courier: string; awb: string }>
  >({});

  // Store KYC settings form
  const [storeForm, setStoreForm] = useState({
    storeName: '',
    gstin: '',
    pickupAddress: '',
    payoutDetails: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAllSellerData = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await fetch('/api/auth/me');
      const meData = await meRes.json();

      if (!meData.authenticated || !meData.user) {
        setCurrentUser(null);
        setLoading(false);
        return;
      }

      setCurrentUser(meData.user);
      if (meData.user.role !== 'artisan_vendor' && meData.user.role !== 'super_admin') {
        setLoading(false);
        return;
      }

      const [prodRes, ordRes, payRes, profRes] = await Promise.all([
        fetch('/api/artisan/products'),
        fetch('/api/artisan/orders'),
        fetch('/api/artisan/payouts'),
        fetch('/api/artisan/profile'),
      ]);

      const [prodJson, ordJson, payJson, profJson] = await Promise.all([
        prodRes.json(),
        ordRes.json(),
        payRes.json(),
        profRes.json(),
      ]);

      if (prodJson.success) {
        setProducts(prodJson.products || []);
        setCategories(prodJson.categories || []);
      }
      if (ordJson.success) {
        setOrders(ordJson.orders || []);
      }
      if (payJson.success) {
        setEarnings(payJson.summary || null);
      }
      if (profJson.success && profJson.profile) {
        setProfile(profJson.profile);
        setStoreForm({
          storeName: profJson.profile.storeName || '',
          gstin: profJson.profile.gstin || '',
          pickupAddress: profJson.profile.pickupAddress || '',
          payoutDetails: profJson.profile.payoutDetails || '',
        });
      }
    } catch (err) {
      console.error('Seller Hub load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllSellerData();
  }, [loadAllSellerData]);

  const switchRole = async (role: string) => {
    setLoading(true);
    setFeedback(null);
    try {
      await fetch('/api/auth/demo-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      await loadAllSellerData();
    } finally {
      setLoading(false);
    }
  };

  const handleRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct || !restockVariant) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/artisan/harvest-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: restockProduct.id,
          variantId: restockVariant.id,
          addedHarvestQuantity: addedQty,
          terroirHarvestNotes: restockNotes,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ type: 'success', text: data.message });
        setRestockProduct(null);
        await loadAllSellerData();
      } else {
        setFeedback({ type: 'error', text: data.error || 'Failed to restock variant.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error during restock.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (product: SeedProduct) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/artisan/products?id=${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ type: 'success', text: `Deleted product "${product.title}".` });
        await loadAllSellerData();
      } else {
        setFeedback({ type: 'error', text: data.error || 'Failed to delete product.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while deleting product.' });
    }
  };

  const handleUpdateOrderFulfillment = async (
    orderId: string,
    newStatus: 'packed' | 'shipped'
  ) => {
    setFeedback(null);
    const track = trackingInputs[orderId] || { courier: 'Delhivery Express', awb: '' };
    if (newStatus === 'shipped' && !track.awb.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter a valid AWB / Courier Tracking Number before marking as Shipped.',
      });
      return;
    }

    try {
      const res = await fetch('/api/artisan/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          itemStatus: newStatus,
          courierName: track.courier || 'Delhivery Express',
          trackingNumber: track.awb,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFeedback({ type: 'success', text: data.message });
        await loadAllSellerData();
      } else {
        setFeedback({ type: 'error', text: data.error || 'Failed to update fulfillment.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error updating order fulfillment.' });
    }
  };

  const handleSaveStoreProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/artisan/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storeForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProfile(data.profile);
        setFeedback({ type: 'success', text: 'Store profile & bank/UPI payout details updated.' });
      } else {
        setFeedback({ type: 'error', text: data.error || 'Failed to update store profile.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error updating store settings.' });
    } finally {
      setSubmitting(false);
    }
  };

  const simulateUnauthorizedAttempt = async () => {
    setFeedback(null);
    const targetForeignId =
      currentUser?.id === 'usr_artisan_mateo' ? 'wg-prod-01' : 'wg-prod-14';
    try {
      const res = await fetch('/api/artisan/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: targetForeignId,
          title: 'Malicious Title Override',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: `🛡️ Defense Triggered [${res.status}]: ${data.error} (Logged to Security Audit Trail)`,
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Request blocked by security guard' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-[var(--wg-text-secondary)]">
          <RefreshCw className="w-5 h-5 animate-spin text-[var(--wg-accent-sage)]" />
          <span>Loading Seller Hub...</span>
        </div>
      </div>
    );
  }

  if (!currentUser || (currentUser.role !== 'artisan_vendor' && currentUser.role !== 'super_admin')) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="p-8 sm:p-12 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center">
            <Lock className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Seller Hub Access Required
          </h1>
          <p className="text-sm text-[var(--wg-text-secondary)] max-w-xl mx-auto leading-relaxed">
            This dashboard is strictly scoped to registered sellers and store administrators.
            {currentUser && (
              <span className="block mt-2 font-mono text-xs text-rose-600 dark:text-rose-400">
                Current Role: {currentUser.email} ({currentUser.role})
              </span>
            )}
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => switchRole('artisan_vendor')}
              className="px-6 py-3 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm"
            >
              Sign In as Seller (Élise Laurent)
            </button>
            <button
              onClick={() => switchRole('super_admin')}
              className="px-6 py-3 rounded-full bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-all shadow-sm"
            >
              Sign In as Super Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingProductsCount = products.filter((p) => p.approvalStatus === 'pending_approval').length;
  const pendingOrdersCount = orders.filter(
    (o) => o.fulfillmentStatus === 'paid' || o.fulfillmentStatus === 'packed'
  ).length;

  return (
    <div className="w-full min-h-screen bg-[var(--wg-bg-page)] transition-colors py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[var(--wg-border-subtle)] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-sage)] font-semibold">
              <Store className="w-4 h-4" />
              <span>Wonders Girl Seller Hub</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal mt-1">
              {profile?.storeName || 'Seller Workspace'}
            </h1>
            <p className="text-xs text-[var(--wg-text-secondary)] mt-1">
              Signed in as {currentUser.name} ({currentUser.email}) · KYC:{' '}
              <span className="font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                {profile?.kycStatus || 'verified'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() => {
                setEditingProduct(null);
                setProductModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-full bg-[var(--wg-accent-sage)] hover:bg-[var(--wg-accent-sage-hover)] text-white text-xs font-semibold tracking-wider uppercase flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" /> Add New Product
            </button>

            <div className="flex items-center gap-1 pl-2 border-l border-[var(--wg-border-subtle)]">
              <button
                onClick={() => switchRole('artisan_vendor')}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-medium ${
                  currentUser.role === 'artisan_vendor'
                    ? 'bg-[var(--wg-accent-sage)] text-white border-[var(--wg-accent-sage)]'
                    : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] border-[var(--wg-border-subtle)]'
                }`}
              >
                Seller View
              </button>
              <button
                onClick={() => switchRole('super_admin')}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-medium ${
                  currentUser.role === 'super_admin'
                    ? 'bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] border-[var(--wg-text-primary)]'
                    : 'bg-[var(--wg-bg-subtle)] text-[var(--wg-text-secondary)] border-[var(--wg-border-subtle)]'
                }`}
              >
                Super Admin
              </button>
            </div>
          </div>
        </div>

        {/* Security Isolation Banner */}
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-900 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong>Tenant Isolation Enforced:</strong> Object-level checks restrict catalog edits, order tracking, and payout ledgers exclusively to your seller account.
            </span>
          </div>
          {currentUser.role === 'artisan_vendor' && (
            <button
              onClick={simulateUnauthorizedAttempt}
              className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 transition-colors flex items-center gap-1.5 shrink-0 shadow-xs"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Test Cross-Vendor Block</span>
            </button>
          )}
        </div>

        {/* Seller KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]">
            <span className="text-[11px] uppercase tracking-wider text-[var(--wg-text-muted)]">
              My Listed Products
            </span>
            <div className="font-serif text-3xl text-[var(--wg-text-primary)] mt-1">
              {products.length}
            </div>
            <span className="text-[11px] text-amber-600 dark:text-amber-400">
              {pendingProductsCount} pending review
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]">
            <span className="text-[11px] uppercase tracking-wider text-[var(--wg-text-muted)]">
              Orders to Fulfill
            </span>
            <div className="font-serif text-3xl text-[var(--wg-text-primary)] mt-1">
              {pendingOrdersCount}
            </div>
            <span className="text-[11px] text-[var(--wg-text-secondary)]">
              {orders.length} total seller orders
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]">
            <span className="text-[11px] uppercase tracking-wider text-[var(--wg-text-muted)]">
              Net Earnings ({earnings?.commissionPercent ?? 10}% fee)
            </span>
            <div className="font-serif text-3xl text-[var(--wg-text-primary)] mt-1">
              {formatINR(earnings?.netEarnedPaise || 0)}
            </div>
            <span className="text-[11px] text-[var(--wg-text-secondary)]">
              Gross: {formatINR(earnings?.grossSalesPaise || 0)}
            </span>
          </div>
          <div className="p-5 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]">
            <span className="text-[11px] uppercase tracking-wider text-[var(--wg-text-muted)]">
              Pending Payout
            </span>
            <div className="font-serif text-3xl text-emerald-600 dark:text-emerald-400 mt-1">
              {formatINR(earnings?.pendingPayoutPaise || 0)}
            </div>
            <span className="text-[11px] text-[var(--wg-text-secondary)]">
              Settled: {formatINR(earnings?.settledPaise || 0)}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--wg-border-subtle)] pb-3">
          {[
            { id: 'products', label: `My Products (${products.length})`, icon: Package },
            { id: 'orders', label: `Orders & Shipping (${orders.length})`, icon: Truck },
            { id: 'payouts', label: 'Earnings & Payouts', icon: IndianRupee },
            { id: 'settings', label: 'Store & KYC Settings', icon: Store },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as SellerTab)}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                  active
                    ? 'bg-[var(--wg-text-primary)] text-[var(--wg-bg-page)] shadow-xs'
                    : 'bg-[var(--wg-bg-surface)] text-[var(--wg-text-secondary)] border border-[var(--wg-border-subtle)] hover:text-[var(--wg-text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-900 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: MY PRODUCTS */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {products.map((product) => {
              const status = product.approvalStatus || 'approved';
              return (
                <div
                  key={product.id}
                  className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-sm space-y-5 flex flex-col justify-between"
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
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-wider text-[var(--wg-accent-sage)] font-bold">
                            {product.categoryName}
                          </span>
                          {status === 'approved' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                              <CheckCircle2 className="w-3 h-3" /> Live on Store
                            </span>
                          )}
                          {status === 'pending_approval' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                              <Clock className="w-3 h-3" /> Pending Review
                            </span>
                          )}
                          {status === 'rejected' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                              <XCircle className="w-3 h-3" /> Rejected
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-lg text-[var(--wg-text-primary)] font-medium leading-tight mt-1 truncate">
                          {product.title}
                        </h3>
                        <p className="text-xs text-[var(--wg-text-muted)] mt-1">
                          Price: {formatINR(product.variants[0]?.priceCents)} · Variants:{' '}
                          {product.variants.length}
                        </p>
                        {product.rejectionReason && (
                          <p className="text-[11px] text-rose-600 mt-1">
                            Note: {product.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-[var(--wg-border-subtle)]">
                      {product.variants.map((v) => {
                        const isLow = v.quantityAvailable <= 5;
                        return (
                          <div
                            key={v.id}
                            className="p-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium truncate">
                                {v.colorName} / {v.size}
                              </span>
                              <span
                                className={`font-mono font-bold ${
                                  isLow ? 'text-rose-600' : 'text-[var(--wg-accent-sage)]'
                                }`}
                              >
                                {v.quantityAvailable}
                              </span>
                            </div>
                            <span className="text-[10px] text-[var(--wg-text-muted)] font-mono">
                              {formatINR(v.priceCents)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRestockProduct(product);
                        setRestockVariant(product.variants[0]);
                        setAddedQty(10);
                        setRestockNotes('');
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--wg-bg-subtle)] hover:bg-[var(--wg-accent-sage)] hover:text-white border border-[var(--wg-border-subtle)] text-[var(--wg-text-primary)] text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Restock
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(product);
                        setProductModalOpen(true);
                      }}
                      className="py-2.5 px-3.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold hover:border-[var(--wg-accent-sage)] flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product)}
                      className="py-2.5 px-3 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete listing"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: VENDOR SCOPED ORDERS & FULFILLMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] text-sm text-[var(--wg-text-secondary)]">
                No customer orders for your products yet.
              </div>
            ) : (
              orders.map((ord) => {
                const track = trackingInputs[ord.orderId] || {
                  courier: ord.courierName || 'Delhivery Express',
                  awb: ord.trackingNumber || '',
                };
                return (
                  <div
                    key={ord.orderId}
                    className="p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--wg-border-subtle)] pb-4">
                      <div>
                        <span className="font-mono text-sm font-bold text-[var(--wg-text-primary)]">
                          {ord.orderNumber}
                        </span>
                        <p className="text-xs text-[var(--wg-text-secondary)]">
                          Buyer: {ord.customerName} · Ship to: {ord.shippingCity},{' '}
                          {ord.shippingState || 'India'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)]">
                          Status: {ord.fulfillmentStatus}
                        </span>
                        <div className="text-right">
                          <div className="text-sm font-semibold font-mono">
                            Net: {formatINR(ord.vendorNetPaise)}
                          </div>
                          <div className="text-[10px] text-[var(--wg-text-muted)]">
                            Gross {formatINR(ord.vendorGrossPaise)} (−{ord.commissionPercent}% fee)
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {ord.vendorItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-xs p-3 rounded-xl bg-[var(--wg-bg-subtle)]"
                        >
                          <div>
                            <span className="font-medium text-[var(--wg-text-primary)]">
                              {item.title}
                            </span>
                            <span className="text-[var(--wg-text-muted)] ml-2">
                              ({item.colorName} / {item.size}) × {item.quantity}
                            </span>
                          </div>
                          <span className="font-mono font-semibold">
                            {formatINR(item.totalPriceCents)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {ord.fulfillmentStatus !== 'shipped' &&
                    ord.fulfillmentStatus !== 'delivered' &&
                    ord.fulfillmentStatus !== 'cancelled' ? (
                      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <input
                          type="text"
                          placeholder="Courier (e.g. Delhivery / Bluedart)"
                          value={track.courier}
                          onChange={(e) =>
                            setTrackingInputs((prev) => ({
                              ...prev,
                              [ord.orderId]: { ...track, courier: e.target.value },
                            }))
                          }
                          className="px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                        />
                        <input
                          type="text"
                          placeholder="AWB / Tracking ID (e.g. DEL-IN-99102)"
                          value={track.awb}
                          onChange={(e) =>
                            setTrackingInputs((prev) => ({
                              ...prev,
                              [ord.orderId]: { ...track, awb: e.target.value },
                            }))
                          }
                          className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateOrderFulfillment(ord.orderId, 'packed')}
                            className="px-4 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold hover:border-[var(--wg-accent-sage)]"
                          >
                            Mark Packed
                          </button>
                          <button
                            onClick={() => handleUpdateOrderFulfillment(ord.orderId, 'shipped')}
                            className="px-4 py-2 rounded-xl bg-[var(--wg-accent-sage)] text-white text-xs font-semibold hover:bg-[var(--wg-accent-sage-hover)]"
                          >
                            Ship &amp; Save AWB
                          </button>
                        </div>
                      </div>
                    ) : (
                      ord.trackingNumber && (
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 font-mono">
                          Dispatched via {ord.courierName} · AWB: {ord.trackingNumber}
                        </div>
                      )
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: EARNINGS & PAYOUTS LEDGER */}
        {activeTab === 'payouts' && earnings && (
          <div className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-4">
              <h3 className="font-serif text-2xl font-normal">Financial Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Total Gross Sales</span>
                  <strong className="text-lg font-mono mt-1 block">
                    {formatINR(earnings.grossSalesPaise)}
                  </strong>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">
                    Platform Commission ({earnings.commissionPercent}%)
                  </span>
                  <strong className="text-lg font-mono text-rose-600 mt-1 block">
                    −{formatINR(earnings.totalCommissionPaise)}
                  </strong>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Settled to Bank/UPI</span>
                  <strong className="text-lg font-mono text-emerald-600 mt-1 block">
                    {formatINR(earnings.settledPaise)}
                  </strong>
                </div>
                <div className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)]">
                  <span className="text-[var(--wg-text-muted)] block">Available Balance</span>
                  <strong className="text-lg font-mono text-[var(--wg-text-primary)] mt-1 block">
                    {formatINR(earnings.pendingPayoutPaise)}
                  </strong>
                </div>
              </div>

              <div className="pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--wg-text-muted)] mb-3">
                  Bank / IMPS Payout Settlement History
                </h4>
                {earnings.payoutHistory.length === 0 ? (
                  <p className="text-xs text-[var(--wg-text-secondary)]">
                    No payouts settled yet. Settlements are released by Store Admin after delivery.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {earnings.payoutHistory.map((p) => (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-xl bg-[var(--wg-bg-subtle)] flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono font-bold">{p.reference}</span>
                          <span className="text-[var(--wg-text-muted)] ml-3">
                            {new Date(p.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        <span className="font-mono font-semibold text-emerald-600">
                          +{formatINR(p.amountPaise)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STORE PROFILE & KYC SETTINGS */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveStoreProfile}
            className="max-w-2xl p-6 sm:p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] space-y-5"
          >
            <h3 className="font-serif text-2xl font-normal">Store KYC &amp; Payout Details</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                  Display Store Name
                </label>
                <input
                  type="text"
                  required
                  value={storeForm.storeName}
                  onChange={(e) => setStoreForm({ ...storeForm, storeName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                  GSTIN Number (for Tax Invoices)
                </label>
                <input
                  type="text"
                  value={storeForm.gstin}
                  onChange={(e) => setStoreForm({ ...storeForm, gstin: e.target.value })}
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                  Warehouse / Pickup Address (for Courier Pickup)
                </label>
                <textarea
                  rows={2}
                  value={storeForm.pickupAddress}
                  onChange={(e) => setStoreForm({ ...storeForm, pickupAddress: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--wg-text-secondary)] block mb-1">
                  Settlement Bank Account / Verified UPI VPA
                </label>
                <input
                  type="text"
                  value={storeForm.payoutDetails}
                  onChange={(e) => setStoreForm({ ...storeForm, payoutDetails: e.target.value })}
                  placeholder="e.g. store@okhdfcbank"
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-mono"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-[var(--wg-text-muted)]">
              <span>
                Commission Rate: <strong>{profile?.commissionPercent ?? 10}%</strong> (Managed by
                Super Admin)
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[var(--wg-accent-sage-hover)]"
              >
                {submitting ? 'Saving...' : 'Save Store Profile'}
              </button>
            </div>
          </form>
        )}

        {/* Quick Restock Modal */}
        {restockProduct && restockVariant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-md p-6 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-2xl space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs uppercase tracking-widest text-[var(--wg-accent-sage)] font-bold">
                    Quick Inventory Restock
                  </span>
                  <h3 className="font-serif text-xl mt-0.5">{restockProduct.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRestockProduct(null)}
                  className="p-1.5 rounded-full hover:bg-[var(--wg-bg-subtle)]"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleRestock} className="space-y-4">
                <div>
                  <label className="text-xs font-medium block mb-1">Variant</label>
                  <select
                    value={restockVariant.id}
                    onChange={(e) => {
                      const v = restockProduct.variants.find((item) => item.id === e.target.value);
                      if (v) setRestockVariant(v);
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                  >
                    {restockProduct.variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.colorName} / {v.size} (Current: {v.quantityAvailable})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Units to Add</label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={addedQty}
                    onChange={(e) => setAddedQty(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Batch Notes</label>
                  <input
                    type="text"
                    value={restockNotes}
                    onChange={(e) => setRestockNotes(e.target.value)}
                    placeholder="Fresh stock arrival"
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRestockProduct(null)}
                    className="px-4 py-2 rounded-full text-xs text-[var(--wg-text-secondary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold uppercase"
                  >
                    {submitting ? 'Updating...' : 'Confirm Restock'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create / Edit Product Modal */}
        <ProductFormModal
          open={productModalOpen}
          onClose={() => setProductModalOpen(false)}
          onSaved={async (msg) => {
            setFeedback({ type: 'success', text: msg });
            await loadAllSellerData();
          }}
          categories={categories}
          editingProduct={editingProduct}
          apiEndpoint="/api/artisan/products"
          isAdmin={currentUser.role === 'super_admin'}
        />
      </div>
    </div>
  );
}
