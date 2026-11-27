'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Lock,
  ShieldCheck,
  Truck,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  QrCode,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useCartStore } from '../../lib/cartStore';
import { checkoutFormSchema, CheckoutFormData } from '../../lib/checkoutValidation';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart, closeCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<CheckoutFormData>>({
    email: 'patron.clara@sanctuary.com',
    firstName: 'Clara',
    lastName: 'de Vaugirard',
    address: '42 Rue des Lavandes',
    apartment: 'Pavillon 4B',
    city: 'Aix-en-Provence',
    state: 'Provence',
    postalCode: '13100',
    country: 'France',
    phone: '+33 4 42 12 34 56',
    shippingMethod: 'standard',
    paymentGateway: 'stripe',
    cardNumber: '•••• •••• •••• 4242',
    cardExpiry: '09/28',
    cardCvc: '888',
    upiId: 'patron@okhdfcbank',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    closeCart();
  }, [closeCart]);

  const subtotalCents = mounted ? getSubtotal() : 0;
  const isFreeShipping = subtotalCents >= 50000;
  const shippingCents = formData.shippingMethod === 'express' ? 3500 : isFreeShipping ? 0 : 2500;
  const discountCents = Math.round((subtotalCents * discountPercent) / 100);
  const taxableSubtotal = Math.max(0, subtotalCents - discountCents);
  const taxCents = Math.round(taxableSubtotal * 0.08); // 8% estimated tax
  const totalCents = taxableSubtotal + shippingCents + taxCents;

  const handleInputChange = (field: keyof CheckoutFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'SANCTUARY10' || promoCode.trim().toUpperCase() === 'HARVEST') {
      setDiscountPercent(10);
      setPromoApplied(true);
    } else {
      setErrors((prev) => ({ ...prev, promo: 'Invalid harvest code. Try "SANCTUARY10"' }));
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    // 1. Zod Validation (CHK-01)
    const result = checkoutFormSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        if (path) fieldErrors[path] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (items.length === 0) {
      setServerError('Your sanctuary bag is empty. Please select an artisanal piece first.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 2. Atomic Redis Inventory Reservation (CHK-02)
      const reserveRes = await fetch('/api/checkout/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            variantId: i.variantId,
            variantSku: i.variantSku,
            quantity: i.quantity,
          })),
        }),
      });

      const reserveData = await reserveRes.json();
      if (!reserveData.success) {
        setServerError(reserveData.error || 'Inventory scarcity: Stock is unavailable.');
        setIsSubmitting(false);
        return;
      }

      // 3. Create Gateway Payment Intent (CHK-03, CHK-04)
      const intentRes = await fetch('/api/checkout/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gateway: formData.paymentGateway,
          totals: {
            subtotalCents,
            shippingCents,
            taxCents,
            totalCents,
          },
        }),
      });

      const intentData = await intentRes.json();
      if (!intentData.success) {
        setServerError('Payment authorization failed.');
        setIsSubmitting(false);
        return;
      }

      // 4. Verify & Finalize Order (CHK-05)
      const verifyRes = await fetch('/api/checkout/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservationId: reserveData.reservationId,
          gateway: formData.paymentGateway,
          customer: {
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
          },
          shippingAddress: {
            address: formData.address,
            apartment: formData.apartment,
            city: formData.city,
            state: formData.state,
            postalCode: formData.postalCode,
            country: formData.country,
          },
          items,
          totals: {
            subtotalCents,
            shippingCents,
            taxCents,
            totalCents,
          },
        }),
      });

      const orderData = await verifyRes.json();
      if (orderData.success) {
        clearCart();
        router.push(
          `/checkout/success?orderNumber=${orderData.orderNumber}&total=${totalCents}&email=${encodeURIComponent(
            formData.email || ''
          )}`
        );
      } else {
        setServerError(orderData.error || 'Order finalization error.');
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      setServerError('A network disturbance occurred. Please verify your connection.');
      setIsSubmitting(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-sand dark:bg-obsidian text-stone-900 dark:text-stone-100 pb-24">
      {/* Checkout Minimal Header */}
      <header className="border-b border-stone-200/80 dark:border-stone-800 bg-sand-50/80 dark:bg-stone-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link href="/" className="flex flex-col">
            <span className="font-serif text-2xl tracking-widest uppercase font-normal text-stone-900 dark:text-stone-100">
              Wonders Girl
            </span>
            <span className="text-[9px] tracking-[0.25em] uppercase text-stone-500 -mt-0.5">
              Sanctuary Checkout
            </span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-stone-400">
            <Lock className="w-4 h-4 text-sage" />
            <span>256-Bit SSL Encrypted</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left Column: Multi-Step Forms (Steps 1 to 3) */}
          <div className="lg:col-span-7 space-y-10">
            {serverError && (
              <div className="p-4 rounded-2xl bg-clay/10 border border-clay/30 text-clay flex items-center gap-3 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitOrder} className="space-y-10">
              {/* STEP 1: Contact & Shipping Address (CHK-01) */}
              <section className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200/80 dark:border-stone-800">
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-stone-900 dark:text-stone-50">
                    1. Dispatch Destination
                  </h2>
                  <span className="text-xs text-stone-500 font-sans">Step 1 of 3</span>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                      Patron Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="patron@sanctuary.com"
                      className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                        errors.email ? 'border-clay ring-1 ring-clay' : 'border-stone-200/80 dark:border-stone-800'
                      } text-sm focus:outline-none focus:border-sage`}
                    />
                    {errors.email && <p className="text-xs text-clay mt-1">{errors.email}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        First Name *
                      </label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                          errors.firstName ? 'border-clay' : 'border-stone-200/80 dark:border-stone-800'
                        } text-sm focus:outline-none focus:border-sage`}
                      />
                      {errors.firstName && <p className="text-xs text-clay mt-1">{errors.firstName}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                          errors.lastName ? 'border-clay' : 'border-stone-200/80 dark:border-stone-800'
                        } text-sm focus:outline-none focus:border-sage`}
                      />
                      {errors.lastName && <p className="text-xs text-clay mt-1">{errors.lastName}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="House number and street name"
                      className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                        errors.address ? 'border-clay' : 'border-stone-200/80 dark:border-stone-800'
                      } text-sm focus:outline-none focus:border-sage`}
                    />
                    {errors.address && <p className="text-xs text-clay mt-1">{errors.address}</p>}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Apartment, Suite (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.apartment}
                        onChange={(e) => handleInputChange('apartment', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 text-sm focus:outline-none focus:border-sage"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                          errors.city ? 'border-clay' : 'border-stone-200/80 dark:border-stone-800'
                        } text-sm focus:outline-none focus:border-sage`}
                      />
                      {errors.city && <p className="text-xs text-clay mt-1">{errors.city}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Postal Code *
                      </label>
                      <input
                        type="text"
                        value={formData.postalCode}
                        onChange={(e) => handleInputChange('postalCode', e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                          errors.postalCode ? 'border-clay' : 'border-stone-200/80 dark:border-stone-800'
                        } text-sm focus:outline-none focus:border-sage`}
                      />
                      {errors.postalCode && <p className="text-xs text-clay mt-1">{errors.postalCode}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Country / Territory *
                      </label>
                      <select
                        value={formData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 text-sm focus:outline-none focus:border-sage"
                      >
                        <option value="France">France</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="India">India</option>
                        <option value="Germany">Germany</option>
                        <option value="Japan">Japan</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Phone (Courier Dispatch) *
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className={`w-full px-4 py-3 rounded-xl bg-sand-100/70 dark:bg-stone-900/70 border ${
                          errors.phone ? 'border-clay' : 'border-stone-200/80 dark:border-stone-800'
                        } text-sm focus:outline-none focus:border-sage`}
                      />
                      {errors.phone && <p className="text-xs text-clay mt-1">{errors.phone}</p>}
                    </div>
                  </div>
                </div>
              </section>

              {/* STEP 2: Shipping Method (CHK-01) */}
              <section className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200/80 dark:border-stone-800">
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-stone-900 dark:text-stone-50">
                    2. Delivery Protocol
                  </h2>
                  <span className="text-xs text-stone-500 font-sans">Step 2 of 3</span>
                </div>

                <div className="space-y-3">
                  <label
                    className={`flex items-start justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.shippingMethod === 'standard'
                        ? 'border-sage ring-2 ring-sage/30 bg-sage/5 dark:bg-sage/10'
                        : 'border-stone-200/80 dark:border-stone-800 bg-sand-100/50 dark:bg-stone-900/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={formData.shippingMethod === 'standard'}
                        onChange={() => handleInputChange('shippingMethod', 'standard')}
                        className="mt-1 text-sage focus:ring-sage"
                      />
                      <div>
                        <span className="block font-medium text-sm text-stone-900 dark:text-stone-100">
                          {isFreeShipping
                            ? 'Complimentary Carbon-Neutral Ground'
                            : 'Standard Carbon-Neutral Ground'}
                        </span>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Solar-cured dispatch from Provence atelier. 4–6 business days with carbon offset.
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {isFreeShipping ? 'FREE' : '$25.00'}
                    </span>
                  </label>

                  <label
                    className={`flex items-start justify-between p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.shippingMethod === 'express'
                        ? 'border-sage ring-2 ring-sage/30 bg-sage/5 dark:bg-sage/10'
                        : 'border-stone-200/80 dark:border-stone-800 bg-sand-100/50 dark:bg-stone-900/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={formData.shippingMethod === 'express'}
                        onChange={() => handleInputChange('shippingMethod', 'express')}
                        className="mt-1 text-sage focus:ring-sage"
                      />
                      <div>
                        <span className="block font-medium text-sm text-stone-900 dark:text-stone-100">
                          Priority Atelier Express Air
                        </span>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Direct chartered cargo with expedited customs clearing. 1–3 business days.
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      $35.00
                    </span>
                  </label>
                </div>
              </section>

              {/* STEP 3: Dual Payment Gateways (CHK-03, CHK-04) */}
              <section className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-stone-200/80 dark:border-stone-800">
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-stone-900 dark:text-stone-50">
                    3. Mindful Payment Authorization
                  </h2>
                  <span className="text-xs text-stone-500 font-sans">Step 3 of 3</span>
                </div>

                {/* Gateway Switcher Tabs */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleInputChange('paymentGateway', 'stripe')}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      formData.paymentGateway === 'stripe'
                        ? 'border-sage ring-2 ring-sage/30 bg-sage/5 dark:bg-sage/10'
                        : 'border-stone-200/80 dark:border-stone-800 bg-sand-100/50 dark:bg-stone-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-sage" />
                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                          Stripe International
                        </span>
                        <span className="text-[10px] text-stone-500">Cards, Apple Pay, Klarna</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold text-[9px] uppercase">
                      Stripe
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleInputChange('paymentGateway', 'razorpay')}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      formData.paymentGateway === 'razorpay'
                        ? 'border-sage ring-2 ring-sage/30 bg-sage/5 dark:bg-sage/10'
                        : 'border-stone-200/80 dark:border-stone-800 bg-sand-100/50 dark:bg-stone-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-teal-600" />
                      <div>
                        <span className="block text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                          Razorpay India
                        </span>
                        <span className="text-[10px] text-stone-500">UPI, NetBanking, RuPay</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold text-[9px] uppercase">
                      Razorpay
                    </span>
                  </button>
                </div>

                {/* Gateway Specific Form Fields */}
                {formData.paymentGateway === 'stripe' ? (
                  /* Stripe Elements (CHK-03) */
                  <div className="p-4 rounded-2xl bg-sand-100/70 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-500 pb-1">
                      <span>Card details encrypted via Stripe TLS 1.3</span>
                      <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-stone-400">
                        <span>Visa</span> · <span>Mastercard</span> · <span>Amex</span> · <span>Apple Pay</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={formData.cardNumber}
                        onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-sm focus:outline-none focus:border-sage font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                          Expiry Date (MM/YY)
                        </label>
                        <input
                          type="text"
                          value={formData.cardExpiry}
                          onChange={(e) => handleInputChange('cardExpiry', e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-sm focus:outline-none focus:border-sage font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                          Security CVC
                        </label>
                        <input
                          type="text"
                          value={formData.cardCvc}
                          onChange={(e) => handleInputChange('cardCvc', e.target.value)}
                          className="w-full px-4 py-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-sm focus:outline-none focus:border-sage font-mono"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Razorpay UPI / Domestic (CHK-04) */
                  <div className="p-4 rounded-2xl bg-sand-100/70 dark:bg-stone-900/70 border border-stone-200/80 dark:border-stone-800 space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-500 pb-1">
                      <span>Instant zero-fee Indian domestic settlement via UPI</span>
                      <span className="text-[10px] font-bold text-teal-600">GPay · PhonePe · Paytm · BHIM</span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-1">
                        Virtual Payment Address (VPA / UPI ID)
                      </label>
                      <input
                        type="text"
                        value={formData.upiId}
                        onChange={(e) => handleInputChange('upiId', e.target.value)}
                        placeholder="yourname@okhdfcbank"
                        className="w-full px-4 py-3 rounded-xl bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-sm focus:outline-none focus:border-teal-600 font-mono"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl font-semibold text-sm tracking-wider uppercase bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-sage dark:hover:bg-sage-light dark:hover:text-stone-900 transition-all duration-200 shadow-md focus:outline-none"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>Securing Harvest Batch & Authorizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      Authorise & Place Sanctuary Order · ${(totalCents / 100).toFixed(2)}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Order Summary Sidebar */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <div className="p-6 rounded-3xl bg-sand-100/90 dark:bg-stone-900/90 border border-stone-200/80 dark:border-stone-800 space-y-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200/80 dark:border-stone-800">
                <h3 className="font-serif text-xl font-normal text-stone-900 dark:text-stone-100">
                  Sanctuary Bag Summary
                </h3>
                <Link
                  href="/collections"
                  className="text-xs text-sage dark:text-sage-light hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to Bag</span>
                </Link>
              </div>

              {/* Items List */}
              <div className="divide-y divide-stone-200/60 dark:divide-stone-800/80 max-h-80 overflow-y-auto scrollbar-none">
                {items.length === 0 ? (
                  <p className="py-6 text-center text-xs text-stone-500">
                    Your bag is currently empty.
                  </p>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="flex gap-3 py-3">
                      <div className="relative w-14 h-18 rounded-lg overflow-hidden bg-sand-200 dark:bg-stone-800 shrink-0 border border-stone-200/80 dark:border-stone-800">
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          sizes="60px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-medium text-stone-900 dark:text-stone-100 truncate">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-stone-500">
                            {item.colorName} · {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                          ${((item.priceCents * item.quantity) / 100).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Harvest Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="flex gap-2 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Harvest or Patron Code"
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-xs uppercase tracking-wider focus:outline-none focus:border-sage"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold tracking-wider uppercase hover:bg-sage transition-colors"
                >
                  Apply
                </button>
              </form>
              {promoApplied && (
                <p className="text-xs text-sage flex items-center gap-1 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Harvest Privilege: 10% Conscious Patron Discount applied.</span>
                </p>
              )}
              {errors.promo && <p className="text-xs text-clay">{errors.promo}</p>}

              {/* Financial Breakdown */}
              <div className="space-y-2.5 pt-3 border-t border-stone-200/80 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400">
                <div className="flex justify-between">
                  <span>Bag Subtotal</span>
                  <span className="font-medium text-stone-900 dark:text-stone-100">
                    ${(subtotalCents / 100).toFixed(2)}
                  </span>
                </div>

                {discountCents > 0 && (
                  <div className="flex justify-between text-sage dark:text-sage-light">
                    <span>10% Patron Privilege</span>
                    <span>-${(discountCents / 100).toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Carbon-Neutral Freight</span>
                  <span className="font-medium text-stone-900 dark:text-stone-100">
                    {shippingCents === 0 ? 'COMPLIMENTARY' : `$${(shippingCents / 100).toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated Taxes & Duties (8%)</span>
                  <span className="font-medium text-stone-900 dark:text-stone-100">
                    ${(taxCents / 100).toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-base font-bold text-stone-900 dark:text-stone-100 pt-3 border-t border-stone-200/80 dark:border-stone-800">
                  <span>Grand Total</span>
                  <span>${(totalCents / 100).toFixed(2)}</span>
                </div>
              </div>

              {/* Reassurance Guarantees */}
              <div className="space-y-2 pt-2 text-[11px] text-stone-500 border-t border-stone-200/80 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-sage" />
                  <span>Certified Carbon-Neutral Maritime & Ground Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-sage" />
                  <span>30-Day Mindful Returns · GOTS Organic Audit Trail</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
