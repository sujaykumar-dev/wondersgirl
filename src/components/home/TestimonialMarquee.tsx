import React from 'react';
import { Star, ShieldCheck } from 'lucide-react';

export function TestimonialMarquee() {
  const testimonials = [
    {
      id: 't-1',
      author: 'Clara M.',
      role: 'Verified Patron · San Francisco',
      quote:
        'The Riviera Peace Silk Robe has a profound, tactile serenity. Knowing the silk moths were unharmed and the dye came from Provence lavender makes wearing it a daily grounding ritual.',
      rating: 5,
      product: 'Riviera Peace Silk Kimono',
    },
    {
      id: 't-2',
      author: 'Eleanor V.',
      role: 'Creative Director · Paris',
      quote:
        'The Highland Alpaca Cardigan is the most exquisite knit I have ever touched. Heavyweight yet weightless warmth, with deep terroir authenticity that fast fashion could never simulate.',
      rating: 5,
      product: 'Highland Brushed Alpaca Cardigan',
    },
    {
      id: 't-3',
      author: 'Priya K.',
      role: 'Founder · Mumbai',
      quote:
        'The Calendula Body Elixir leaves skin with a golden satin veil without feeling greasy. Wonders Girl sets the gold standard for radical transparency and non-toxic luxury.',
      rating: 5,
      product: 'Botanical Calendula Body Elixir',
    },
  ];

  return (
    <section className="py-20 bg-[var(--wg-bg-subtle)] border-b border-[var(--wg-border-subtle)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--wg-accent-clay)] font-semibold">
            Sensory Testimonials
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[var(--wg-text-primary)] font-normal">
            Voices from Our Sanctuary
          </h2>
          <p className="text-sm text-[var(--wg-text-secondary)]">
            Verified reflections from conscious women exploring mindful rituals.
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

                <p className="text-sm text-[var(--wg-text-secondary)] leading-relaxed italic">
                  "{t.quote}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--wg-border-subtle)] flex items-center justify-between">
                <div>
                  <h4 className="font-serif text-base font-medium text-[var(--wg-text-primary)]">
                    {t.author}
                  </h4>
                  <div className="text-[11px] text-[var(--wg-text-muted)]">{t.role}</div>
                </div>
                <div className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-[var(--wg-accent-sage)] bg-[var(--wg-bg-subtle)] px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
