import React from 'react';
import { ShieldCheck, Leaf, Truck, CreditCard } from 'lucide-react';

export function TrustMarquee() {
  const pillars = [
    {
      number: '01',
      title: '100% Pure & Authentic',
      tagline: 'Certified Natural Fabrics',
      description: 'Made from pure silk, fine wool, and botanical extracts without harsh synthetic chemicals.',
      icon: Leaf,
    },
    {
      number: '02',
      title: 'Free & Fast Delivery',
      tagline: 'Free on Orders Above ₹999',
      description: 'Prompt doorstep delivery across India with reliable couriers and SMS tracking updates.',
      icon: Truck,
    },
    {
      number: '03',
      title: 'Easy 7-Day Returns',
      tagline: 'Hassle-Free Exchange',
      description: 'Need a different size? Enjoy doorstep pickup and seamless refunds with no hidden conditions.',
      icon: ShieldCheck,
    },
    {
      number: '04',
      title: 'Secure UPI & COD',
      tagline: 'Pay Online or on Delivery',
      description: 'Pay safely with PhonePe, Google Pay, Paytm, cards, or choose Cash on Delivery at checkout.',
      icon: CreditCard,
    },
  ];

  return (
    <section className="py-14 bg-[var(--wg-bg-subtle)] border-b border-[var(--wg-border-subtle)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.number}
                className="flex flex-col justify-between p-6 rounded-2xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-xs hover:shadow-md transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-[var(--wg-accent-clay)] tracking-widest">
                      {pillar.number}
                    </span>
                    <div className="p-2 rounded-xl bg-[var(--wg-bg-subtle)] text-[var(--wg-accent-sage)] group-hover:bg-[var(--wg-accent-sage)] group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h4 className="font-serif text-lg font-medium text-[var(--wg-text-primary)]">
                    {pillar.title}
                  </h4>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--wg-text-muted)] font-semibold mt-0.5">
                    {pillar.tagline}
                  </div>
                  <p className="mt-2 text-xs text-[var(--wg-text-secondary)] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
