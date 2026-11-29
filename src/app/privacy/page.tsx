import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, Eye, ArrowLeft, Mail, FileText } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — Wonders Girl',
  description: 'How Wonders Girl collects, protects, and uses customer data in accordance with Indian data privacy standards.',
};

export default function PrivacyPolicyPage() {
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
          Customer Data Protection
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal">
          Privacy Policy
        </h1>
        <p className="text-sm text-[var(--wg-text-secondary)]">
          Last Updated: November 2026 · Compliant with the Information Technology Act, 2000 & Digital Personal Data Protection Act (DPDPA).
        </p>
      </div>

      <div className="prose prose-stone dark:prose-invert max-w-none space-y-8 text-sm leading-relaxed text-[var(--wg-text-secondary)]">
        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            1. Information We Collect
          </h2>
          <p>
            When you browse, create an account, or place an order with Wonders Girl, we collect only the information necessary to fulfill your orders and enhance your shopping experience:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Contact &amp; Shipping Details:</strong> Full name, delivery address, city, state, postal PIN code, email address, and phone number for delivery coordination.</li>
            <li><strong>Order &amp; Transaction Records:</strong> Purchased items, sizes, quantities, order numbers, invoice records, and delivery history.</li>
            <li><strong>Payment Information:</strong> We do NOT store card CVVs or net banking passwords. All payments are processed via PCI-DSS compliant gateways (Razorpay, Stripe, UPI).</li>
            <li><strong>Technical &amp; Session Data:</strong> IP address, device type, browser headers, and cookie identifiers used for authentication and rate-limiting security.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            2. How We Use Your Information
          </h2>
          <p>
            Your information is strictly utilized for core e-commerce fulfillment purposes:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Dispatching orders via trusted Indian courier partners (Delhivery, Blue Dart).</li>
            <li>Sending order confirmations, tracking links, and digital GST tax invoices.</li>
            <li>Managing Wonders Circle loyalty rewards and order discounts.</li>
            <li>Preventing automated fraud, abuse, and brute-force attacks.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            3. Zero Third-Party Data Selling
          </h2>
          <p>
            We respect your privacy. Wonders Girl does not sell, rent, lease, or monetize your personal details to data brokers, telemarketers, or unauthorized third parties under any circumstances.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            4. Data Security &amp; Encryption
          </h2>
          <p>
            All network communication is strictly encrypted over TLS 1.3 / HTTPS. Session tokens are signed using high-entropy HMAC cryptographic secrets and stored in secure, HttpOnly, SameSite cookies to protect against cross-site scripting (XSS) and unauthorized token extraction.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl text-[var(--wg-text-primary)] font-medium">
            5. Contact Our Privacy Officer
          </h2>
          <p>
            If you have questions regarding your stored personal data or wish to request data correction or deletion:
          </p>
          <div className="p-5 rounded-2xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs text-[var(--wg-text-primary)] space-y-1">
            <p><strong>Grievance &amp; Privacy Officer:</strong> Sujay Kumar / Wonders Girl Legal</p>
            <p><strong>Email:</strong> privacy@wondersgirl.com</p>
            <p><strong>Registered Address:</strong> Wonders Girl Apparel, Bengaluru, Karnataka, India - 560038</p>
          </div>
        </section>
      </div>
    </div>
  );
}
