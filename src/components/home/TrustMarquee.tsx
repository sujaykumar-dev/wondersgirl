import React from 'react';
import { ShieldCheck, Leaf, Globe, Sparkles } from 'lucide-react';

export function TrustMarquee() {
  const pillars = [
    {
      number: '01',
      title: 'Ethical Ahimsa Silk',
      tagline: 'Non-Violent Harvesting',
      description: 'Cruelty-free silk harvested after the moth flies free, respecting natural life cycles.',
      icon: Leaf,
    },
    {
      number: '02',
      title: 'Living Terroir Dyes',
      tagline: '100% Plant & Mineral Pigments',
      description: 'Colored using wild madder root, French lavender, and pomegranate rinds. Zero petroleum synthetics.',
      icon: Sparkles,
    },
    {
      number: '03',
      title: 'Carbon-Neutral Delivery',
      tagline: 'Complimentary Over $500',
      description: 'Offsetting 100% of transport emissions with regenerative reforestation partnerships.',
      icon: Globe,
    },
    {
      number: '04',
      title: 'Mindful Concierge',
      tagline: '30-Day Effortless Returns',
      description: 'Bespoke silk care consultations, personal sizing advice, and circular garment recycling.',
      icon: ShieldCheck,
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
                  <p className="mt-2.5 text-xs text-[var(--wg-text-secondary)] leading-relaxed">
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
