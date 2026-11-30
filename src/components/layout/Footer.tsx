import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Leaf, Truck, CreditCard } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full bg-[var(--wg-bg-surface)] border-t border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)] transition-colors">
      {/* Upper Newsletter Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[var(--wg-border-subtle)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              Join Our Community
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] mt-2 font-normal">
              Special offers, new arrivals & styling tips.
            </h3>
            <p className="mt-3 text-sm text-[var(--wg-text-secondary)] max-w-lg leading-relaxed">
              Subscribe to get exclusive member discounts, early access to new collections, and simple wardrobe care guides delivered straight to your inbox.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              id="newsletter-email"
              name="email"
              placeholder="Enter your email address"
              className="flex-1 px-5 py-3.5 rounded-full bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-[var(--wg-text-primary)] placeholder-[var(--wg-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--wg-accent-sage)] text-sm"
              aria-label="Email address for newsletter"
            />
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-sm font-medium tracking-wide hover:bg-[var(--wg-accent-sage-hover)] transition-all shadow-sm"
            >
              <span>Subscribe</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main 4-Column Navigation Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/collections/capsules" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/collections/silk" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Dresses & Pure Silk
                </Link>
              </li>
              <li>
                <Link href="/collections/knitwear" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Sweaters & Cardigans
                </Link>
              </li>
              <li>
                <Link href="/collections/apothecary" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Beauty & Skincare
                </Link>
              </li>
              <li>
                <Link href="/collections/home" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Home & Living
                </Link>
              </li>
              <li>
                <Link href="/collections/growth" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Stationery & Planners
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              About Wonders Girl
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/story" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Our Story & Craft
                </Link>
              </li>
              <li>
                <Link href="/lookbook" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Interactive Lookbook
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Pure Silk Sourcing
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Natural Plant Dyes
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/track" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Shipping & Delivery Info
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Easy 7-Day Returns
                </Link>
              </li>
              <li>
                <Link href="/support" className="hover:text-[var(--wg-accent-sage)] transition-colors font-medium text-[var(--wg-accent-sage)]">
                  Customer Care &amp; Grievances
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              Wonders Circle & Payments
            </h4>
            <p className="text-sm leading-relaxed mb-4 text-[var(--wg-text-secondary)]">
              Earn 1 reward point for every ₹100 spent. Redeem points for instant discounts on future orders.
            </p>
            <div className="space-y-2 text-xs text-[var(--wg-text-muted)]">
              <p className="font-medium text-[var(--wg-text-primary)]">Accepted Payment Modes:</p>
              <p>UPI (GPay, PhonePe, Paytm), RuPay, Credit/Debit Cards, NetBanking, Cash on Delivery (COD).</p>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-16 pt-8 border-t border-[var(--wg-border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-[var(--wg-text-secondary)]">
          <div className="flex items-center gap-2.5">
            <Leaf className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
            <span>100% Pure Natural Fabrics</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
            <span>Free Delivery Above ₹999</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
            <span>Easy 7-Day Returns</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-4 h-4 text-[var(--wg-accent-ochre)] shrink-0" />
            <span>Secure UPI & COD Available</span>
          </div>
        </div>

        {/* Bottom Legal & Copyright */}
        <div className="mt-12 pt-8 border-t border-[var(--wg-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--wg-text-muted)]">
          <p>© {new Date().getFullYear()} Wonders Girl. All rights reserved. Handcrafted with care.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-[var(--wg-text-primary)] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--wg-text-primary)] transition-colors">
              Terms of Service
            </Link>
            <Link href="/artisan" className="text-[var(--wg-accent-sage)] hover:underline transition-colors font-medium">
              🏪 Seller Hub
            </Link>
            <Link href="/admin" className="text-[var(--wg-accent-clay)] hover:underline transition-colors font-medium">
              🛡️ Admin Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
