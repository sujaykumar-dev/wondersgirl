# Wonders Girl — Botanical Sanctuary Flagship E-Commerce

## What This Is

Wonders Girl (`wondersgirl.com`) is a premium direct-to-consumer (D2C) e-commerce storefront dedicated to mindful women's lifestyle, organic peace silks, conscious knitwear, and holistic self-care rituals. Built from scratch with Next.js 15 (App Router), TypeScript, MySQL (Drizzle ORM), and Redis, the platform embodies **Design 3: Botanical Sanctuary** — benchmarked against *Aesop, Flamingo Estate, Ilia Beauty, and Goop*.

## Core Value

Provide a serene, tactile, high-conversion shopping experience that pairs radical transparency (terroir stamps, GOTS seals) with sub-second page loads, instant cart operations, and zero-inventory-drift checkout.

## Business Context

- **Customer**: Mindful luxury shoppers, conscious consumers, and wellness ritualists seeking certified non-toxic garments and holistic self-care (Personas: Clara the Mindful Purist, Eleanor the Luxury Ritualist, Priya the Dynamic Trendsetter).
- **Revenue Model**: Direct-to-Consumer (D2C) e-commerce sales, limited capsule harvest drops, and VIP Wonders Circle loyalty perks.
- **Success Metric**: Sub-1.2s Largest Contentful Paint (LCP), >3.2% e-commerce conversion rate, 0% overselling during flash drops, and >$185 Average Order Value (AOV).
- **Strategy Notes**: Full specifications documented in [PRD.md](file:///mnt/data/Projects/wondersgirl/PRD.md), [Design.md](file:///mnt/data/Projects/wondersgirl/Design.md), [Architecture.md](file:///mnt/data/Projects/wondersgirl/Architecture.md), and [Techstack.md](file:///mnt/data/Projects/wondersgirl/Techstack.md).

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Storefront & Harvest Discovery: Atmospheric hero banner, curated harvest showcase, terroir origin stamps, and 4-pillar trust architecture.
- [ ] Faceted PLP & Collection Browsing: 2/3/4 column density switcher, multi-attribute filter drawer (category, size, conscious fabric, color), and quick-add size pills.
- [ ] Dual-Column Sticky PDP: 4-thumbnail gallery rail with hover zoom, live color/size swatch picker, sensorial transparency accordions, and sticky mobile buy bar.
- [ ] Slide-Over Cart Drawer & Free Shipping Progress: $500 free shipping meter, in-cart upsells, and sub-5ms Redis state synchronization.
- [ ] Checkout Engine & Dual Payment Gateways: Stripe Elements (Global Cards, Apple Pay, Klarna) + Razorpay (India UPI, NetBanking) with atomic stock reservation.
- [ ] VIP Wonders Circle & Customer Accounts: Passwordless magic link and Google OAuth via Auth.js, order history, and loyalty tier rewards.
- [ ] Hostinger Cloud Production Optimization: Standalone Next.js Node.js process under PM2 cluster, Cloudflare R2 media CDN, and Redis cache handler.

### Out of Scope

- Legacy WooCommerce/WordPress codebase — permanently quarantined and decommissioned due to past unmaintained plugin vulnerabilities.
- Native mobile applications (iOS/Android) — responsive mobile-first PWA satisfies all mobile conversion requirements for v1.
- Multi-vendor marketplace — Wonders Girl operates exclusively as an artisanal single-brand flagship.

## Context

- Target hosting infrastructure is Hostinger Cloud (Linux KVM / Cloud Startup node) with local MySQL 8.0/MariaDB and Redis.
- Media assets and photography are offloaded to Cloudflare R2 (`cdn.wondersgirl.com`) to eliminate egress bandwidth costs and local disk bloat.
- Design confirmed as **Design 3: Botanical Sanctuary** featuring dual-theme palettes: Light ("Warm Sand & Wild Sage") and Dark ("Forest Obsidian & Pale Sage").

## Key Decisions

| Decision | Rationale | Outcome |
| :--- | :--- | :--- |
| **Design 3 Confirmed** | User selected Botanical Sanctuary over Atelier, Minimal, and High-Street. | Approved |
| **Next.js Standalone Build** | Keeps RAM usage < 250MB under PM2 on Hostinger Cloud vs heavy server runtimes. | Approved |
| **Drizzle ORM over Prisma** | Generates lightweight raw SQL with <10MB RAM footprint vs 80MB+ Rust engine in Prisma. | Approved |
| **Dual Payment Gateway** | Stripe handles global cards/Klarna; Razorpay handles frictionless India UPI. | Approved |
| **Redis Lua Stock Locks** | Guarantees atomic inventory decrement during peak drops before touching MySQL. | Approved |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-11-27 after initialization*
