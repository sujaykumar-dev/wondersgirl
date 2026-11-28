import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Leaf, Globe, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full bg-[var(--wg-bg-surface)] border-t border-[var(--wg-border-subtle)] text-[var(--wg-text-secondary)] transition-colors">
      {/* Upper Newsletter & Philosophy Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[var(--wg-border-subtle)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[var(--wg-accent-clay)] font-semibold">
              The Botanical Dispatch
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] mt-2 font-normal">
              Invitations to mindful living & seasonal harvests.
            </h3>
            <p className="mt-3 text-sm text-[var(--wg-text-secondary)] max-w-lg leading-relaxed">
              Join our conscious inner sanctuary. Receive intimate field notes from our Provence silk ateliers, private previews of limited seasonal capsules, and holistic self-care essays.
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
              <span>Join Sanctuary</span>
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
              Sanctuary Collections
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/collections/harvest" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Autumn Harvest Capsule
                </Link>
              </li>
              <li>
                <Link href="/collections/silk" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Organic Peace Silk
                </Link>
              </li>
              <li>
                <Link href="/collections/knitwear" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Highland Alpaca Knits
                </Link>
              </li>
              <li>
                <Link href="/collections/apothecary" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Botanical Apothecary
                </Link>
              </li>
              <li>
                <Link href="/collections/growth" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Ambition & Growth
                </Link>
              </li>
              <li>
                <Link href="/lookbook" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Interactive Lookbook
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              Radical Transparency
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/story" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Provence Silk Terroir
                </Link>
              </li>
              <li>
                <Link href="/ethics" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Ahimsa Peace Silk Philosophy
                </Link>
              </li>
              <li>
                <Link href="/dyes" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Zero-Synthetics Botanical Dyes
                </Link>
              </li>
              <li>
                <Link href="/certifications" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  GOTS Organic Audit Trail
                </Link>
              </li>
              <li>
                <Link href="/carbon" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Carbon-Neutral Verification
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              Concierge & Care
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/care" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Silk & Wool Care Guide
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Carbon-Neutral Shipping
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  30-Day Mindful Returns
                </Link>
              </li>
              <li>
                <Link href="/concierge" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Personal Stylist Concierge
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[var(--wg-accent-sage)] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4 */}
          <div>
            <h4 className="font-serif text-lg text-[var(--wg-text-primary)] mb-4 font-normal">
              Wonders Circle
            </h4>
            <p className="text-sm leading-relaxed mb-4 text-[var(--wg-text-secondary)]">
              Our holistic rewards program. Earn harvest tokens on conscious purchases and unearth bespoke gifts.
            </p>
            <div className="space-y-2">
              <Link
                href="/circle"
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--wg-accent-clay)] hover:underline"
              >
                <span>Explore Tier Benefits</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <div className="pt-2 text-xs text-[var(--wg-text-muted)]">
                Silver Sage · Golden Ochre · Obsidian Sanctum
              </div>
            </div>
          </div>
        </div>

        {/* Sustainability Credential Badges */}
        <div className="mt-16 pt-8 border-t border-[var(--wg-border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-[var(--wg-text-secondary)]">
          <div className="flex items-center gap-2.5">
            <Leaf className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
            <span>100% GOTS Certified Organic</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
            <span>Carbon-Neutral Global Shipping</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[var(--wg-accent-sage)] shrink-0" />
            <span>Cruelty-Free Non-Violent Peace Silk</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[var(--wg-accent-ochre)] shrink-0" />
            <span>Hand-Batched Botanical Dyes</span>
          </div>
        </div>

        {/* Bottom Legal & Copyright */}
        <div className="mt-12 pt-8 border-t border-[var(--wg-border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--wg-text-muted)]">
          <p>© {new Date().getFullYear()} Wonders Girl LLC. All rights reserved. Handcrafted with intention.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-[var(--wg-text-primary)] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[var(--wg-text-primary)] transition-colors">
              Terms of Service
            </Link>
            <Link href="/artisan" className="text-[var(--wg-accent-sage)] hover:underline transition-colors font-medium">
              🌿 Artisan Portal
            </Link>
            <Link href="/admin" className="text-[var(--wg-accent-clay)] hover:underline transition-colors font-medium">
              🛡️ Admin Command
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
