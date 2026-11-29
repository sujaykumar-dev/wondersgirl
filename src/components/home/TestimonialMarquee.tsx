import React from 'react';
import { Star, ShieldCheck } from 'lucide-react';

export function TestimonialMarquee() {
  const testimonials = [
    {
      id: 't-1',
      author: 'Ananya S.',
      role: 'Verified Buyer · Bengaluru',
      quote:
        'The Riviera Pure Silk Robe is absolutely gorgeous! The silk quality is pure, lightweight, and so soft on the skin. It arrived in beautiful packaging in just 3 days.',
      rating: 5,
      product: 'Riviera Pure Silk Robe',
    },
    {
      id: 't-2',
      author: 'Priya K.',
      role: 'Verified Buyer · Mumbai',
      quote:
        'The Highland Soft Knit Cardigan is easily my favorite piece now. Warm, lightweight, and fits true to size. So refreshing to find honest craftsmanship and fast delivery.',
      rating: 5,
      product: 'Highland Soft Knit Cardigan',
    },
    {
      id: 't-3',
      author: 'Sneha M.',
      role: 'Verified Buyer · New Delhi',
      quote:
        'The Calendula Glow Body Oil leaves my skin soft and glowing without any greasy feel. Wonders Girl is my new go-to brand for pure fabrics and clean beauty.',
      rating: 5,
      product: 'Calendula Glow Body Oil',
    },
  ];

  return (
    <section className="py-20 bg-[var(--wg-bg-subtle)] border-b border-[var(--wg-border-subtle)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
            Real Experiences
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Customer Reviews & Ratings
          </h2>
          <p className="text-sm text-[var(--wg-text-secondary)]">
            Read verified reviews from customers across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-8 rounded-3xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* 5 Stars */}
                <div className="flex items-center gap-1 mb-4 text-[var(--wg-accent-ochre)]">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-sm text-[var(--wg-text-primary)] leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              {/* Author & Badge */}
              <div className="mt-6 pt-4 border-t border-[var(--wg-border-subtle)] flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-[var(--wg-text-primary)]">
                    {t.author}
                  </h4>
                  <p className="text-[11px] text-[var(--wg-text-muted)]">{t.role}</p>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[var(--wg-accent-sage)] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified Purchase</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
