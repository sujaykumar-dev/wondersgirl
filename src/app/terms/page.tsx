import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, RotateCcw, Truck, ShieldAlert } from 'lucide-react';

export const metadata = {
  title: 'Terms of Service — Wonders Girl',
  description: 'Terms and conditions for shopping on Wonders Girl, including shipping, returns, cancellations, and payment policies.',
};

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 text-[var(--wg-text-primary)]">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[var(--wg-accent-sage)] hover:underline mb-8"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Storefront</span>
      </Link>

      <div className="space-y-4 border-b border-[var(--wg-border-subtle)] pb-8 mb-10">
        <span className="text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
          Customer Agreement
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal">
          Terms of Service
        </h1>
        <p className="text-sm text-[var(--wg-text-secondary)]">
          Last Updated: November 2026 · Governed by the Consumer Protection (E-Commerce) Rules, 2020.
        </p>
      </div>

      <div className="prose prose-stone dark:prose-invert max-w-none space-y-8 text-sm leading-relaxed text-[var(--wg-text-secondary)]">
        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            1. Overview &amp; Acceptance
          </h2>
          <p>
            By accessing or purchasing from Wonders Girl (&quot;we&quot;, &quot;us&quot;, or &quot;the platform&quot;), you agree to these Terms of Service. Please review them carefully before placing an order.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            2. Product Pricing &amp; Taxes
          </h2>
          <p>
            All prices displayed on the storefront are in <strong>Indian Rupees (₹ INR)</strong> and include all applicable Goods and Services Tax (GST) as per Indian law. We reserve the right to correct pricing errors before order fulfillment.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            3. Shipping &amp; Delivery Policy
          </h2>
          <p>
            We deliver to deliverable postal PIN codes across India via partner couriers (Delhivery, Blue Dart, Express Air):
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Free Delivery:</strong> Applied automatically on all prepaid and COD orders with subtotal above ₹999.</li>
            <li><strong>Standard Shipping:</strong> ₹99 for orders under ₹999 (3–5 business days delivery).</li>
            <li><strong>Express Air Delivery:</strong> ₹199 (1–2 business days priority dispatch).</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            4. Easy 7-Day Returns &amp; Refunds
          </h2>
          <p>
            We provide a hassle-free 7-day return policy for unworn, unwashed apparel with original brand tags attached:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>You can initiate a return from your Account Dashboard within 7 calendar days of delivery.</li>
            <li>Free return doorstep pickup is arranged by our courier partners.</li>
            <li>Refunds are credited directly to your original payment method (or bank account/UPI for COD) within 3–5 banking days following quality inspection.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            5. Payment Methods &amp; COD Safety
          </h2>
          <p>
            We accept UPI (GPay, PhonePe, Paytm), RuPay, Credit/Debit cards, Net Banking, and Cash on Delivery (COD). For COD orders, our logistics partner will deliver the package to your address where you can inspect the outer packaging and pay in cash or via mobile UPI QR scan.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            6. Customer Support &amp; Grievance Redressal
          </h2>
          <p>
            In compliance with Rule 5(9) of the Consumer Protection (E-Commerce) Rules 2020:
          </p>
          <div className="p-5 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)] space-y-1">
            <p><strong>Support Desk:</strong> support@wondersgirl.com</p>
            <p><strong>Response Time:</strong> Acknowledgment within 48 hours; resolution within 30 days.</p>
            <p><strong>Jurisdiction:</strong> Courts of Bengaluru, Karnataka, India.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
