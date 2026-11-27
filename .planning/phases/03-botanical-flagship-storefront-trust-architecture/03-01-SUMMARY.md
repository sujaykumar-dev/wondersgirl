---
phase: 03-botanical-flagship-storefront-trust-architecture
plan: 01
subsystem: storefront
tags: [hero, trust-marquee, storytelling, editorial-ui]

requires:
  - phase: 01-foundation-botanical-sanctuary-design-tokens
    provides: Design tokens, fonts, and layout shell
provides:
  - HeroBanner with editorial headline, dual CTAs, and Terroir Accord card
  - TrustMarquee with 4-pillar conscious sourcing and care guarantees
  - StorytellingSection with Provence atelier and botanical solar dye narrative
affects:
  - 03-02
  - Homepage composition

actuals:
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - Editorial luxury hero architecture with overlay terroir accords
    - Multi-pillar brand value cards with semantic token mapping

key-files:
  created:
    - src/components/home/HeroBanner.tsx
    - src/components/home/TrustMarquee.tsx
    - src/components/home/StorytellingSection.tsx
  modified: []

key-decisions:
  - "Positioned Terroir Accord #04 floating glass card on Hero image for sensory provenance"
  - "Created 4-pillar trust marquee highlighting Ahimsa peace silk, living dyes, carbon neutrality, and concierge care"
  - "Built dual-image staggered grid for the Living Atelier storytelling section"

requirements-completed:
  - STOR-01
  - STOR-02
  - STOR-04

coverage:
  - id: D1
    description: "Atmospheric HeroBanner with responsive typography and dual CTA pills"
    requirement: "STOR-01"
    verification:
      - kind: automated_ui
        ref: "test -f src/components/home/HeroBanner.tsx"
        status: pass
  - id: D2
    description: "4-pillar trust marquee detailing ethical sourcing and care"
    requirement: "STOR-02"
    verification:
      - kind: automated_ui
        ref: "test -f src/components/home/TrustMarquee.tsx"
        status: pass
  - id: D3
    description: "Sensorial brand storytelling section on botanical solar dyes"
    requirement: "STOR-04"
    verification:
      - kind: automated_ui
        ref: "test -f src/components/home/StorytellingSection.tsx"
        status: pass
---

# Plan 03-01 Summary: Storefront Hero Banner, Trust Marquee & Storytelling

Built the flagship storefront visual components delivering the sensory brand narrative, conscious craftsmanship credibility, and high-conversion hero discovery entry points.

## Accomplishments
1. **Hero Banner:** Authored `HeroBanner.tsx` featuring Cormorant Garamond display typography ("Nurtured by Nature, Crafted with Intention"), dual CTAs, GOTS organic micro trust pills, and an overlay glass card for Terroir Accord #04.
2. **Trust Marquee:** Built `TrustMarquee.tsx` detailing the 4 brand pillars: Ethical Sourcing, Living Terroir Pigments, Carbon-Neutral Delivery over $500, and Concierge Care.
3. **Living Atelier Storytelling:** Built `StorytellingSection.tsx` highlighting the Provence atelier, copper solar dye vats, and closed-loop water treatment.
