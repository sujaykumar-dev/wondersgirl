# Roadmap: Wonders Girl Flagship E-Commerce

## Overview

This roadmap defines the end-to-end execution path for building the **Wonders Girl** e-commerce platform from scratch. Grounded in **Design 3: Botanical Sanctuary**, the implementation progresses from foundational design tokens and relational data architecture through interactive storefronts, faceted collection discovery, dual-column product pages, slide-over cart drawers, checkout with atomic inventory locks, to customer accounts and Hostinger Cloud production deployment.

## Phases

- [x] **Phase 1: Foundation & Botanical Sanctuary Design Tokens** - Initialize Next.js 15 App Router, configure Tailwind tokens for Light/Dark themes, typography scales, and responsive layout shell.
- [x] **Phase 2: Relational Data Layer, Redis Caching & Product Seeding** - Implement MySQL schema with Drizzle ORM, configure Redis caching client, and seed 12+ luxury botanical products.
- [x] **Phase 3: Botanical Flagship Storefront & Trust Architecture** - Build atmospheric harvest hero, 4-pillar trust marquee, curated product grid, and sensorial storytelling sections.
- [x] **Phase 4: Catalog Browsing & Faceted Collection Discovery** - Build PLP collection grid with 2/3/4 column density switcher, multi-attribute filter drawer, and quick-add size pills.
- [x] **Phase 5: Dual-Column Sticky Product Detail Page (PDP)** - Implement dual-column PDP with 4-thumbnail gallery zoom, live color/size swatches, transparency accordions, and sticky mobile buy bar.
- [x] **Phase 6: Slide-Over Cart Drawer, Redis State & In-Cart Upsells** - Build slide-over cart drawer with $500 free shipping progress meter, sub-5ms Redis state sync, and smart one-click upsells.
- [ ] **Phase 7: Checkout Engine, Dual Payment Gateways & Stock Reservation** - Build checkout flow with Zod validation, atomic Redis Lua inventory reservation, Stripe Elements, and Razorpay UPI.
- [ ] **Phase 8: User Accounts, VIP Wonders Circle & Order History** - Implement passwordless magic links, Google OAuth, customer order history dashboard, and loyalty tier perks.
- [ ] **Phase 9: Hostinger Cloud Standalone Production Deployment & Optimization** - Configure Next.js standalone build under PM2 cluster, Cloudflare R2 media CDN pipeline, and edge caching.

---

## Phase Details

### Phase 1: Foundation & Botanical Sanctuary Design Tokens
**Goal**: Establish the core Next.js 15 standalone application with Tailwind CSS, Cormorant Garamond & Plus Jakarta Sans typography, dual-theme (Light/Dark) CSS tokens, and layout shell.  
**Depends on**: Nothing (first phase)  
**Requirements**: FOUN-01, FOUN-02, FOUN-03, FOUN-04, FOUN-05  
**Success Criteria** (what must be TRUE):
  1. Next.js 15 App Router boots cleanly in standalone mode with zero build warnings.
  2. Botanical Sanctuary tokens (Raw Sand `#F4EFE6`, Sage `#4E604A`, Clay `#A6634E`, Dark Obsidian `#121613`) render with seamless theme toggle and persistent local storage state.
  3. Global Layout shell features announcement ticker bar, brand emblem header with navigation drawer, and luxury footer across mobile and desktop breakpoints.
**Plans**: 2 plans

Plans:
- [x] 01-01: Initialize Next.js 15 project in `/mnt/data/Projects/wondersgirl` with TypeScript, Tailwind CSS, Lucide icons, and configure `next.config.ts` for standalone output.
- [x] 01-02: Implement Botanical Sanctuary theme token architecture (`globals.css`), Google Fonts (*Cormorant Garamond* and *Plus Jakarta Sans*), responsive Header, Mobile Drawer, and Footer.

---

### Phase 2: Relational Data Layer, Redis Caching & Product Seeding
**Goal**: Implement the complete Drizzle ORM schema on MySQL/MariaDB and Redis caching/session client with realistic botanical product catalog seeds.  
**Depends on**: Phase 1  
**Requirements**: DATA-01, DATA-02, DATA-03, DATA-04  
**Success Criteria** (what must be TRUE):
  1. MySQL tables (`users`, `products`, `variants`, `inventory`, `orders`, `order_items`, `carts`) are initialized with correct primary/foreign key relations.
  2. Redis connection pool manages sub-millisecond get/set operations with graceful fallback and connection error handling.
  3. Database is populated with 12+ luxury botanical products (organic peace silks, alpaca knitwear, apothecary) with variants, prices, terroir metadata, and images.
**Plans**: 2 plans

Plans:
- [x] 02-01: Configure Drizzle ORM schema (`src/db/schema.ts`), database connection pool (`src/db/index.ts`), and Drizzle Kit migration scripts.
- [x] 02-02: Configure Redis client (`src/lib/redis.ts`) and create comprehensive database seed script with rich botanical apparel data and high-res imagery.

---

### Phase 3: Botanical Flagship Storefront & Trust Architecture
**Goal**: Build the atmospheric homepage delivering sensorial luxury storytelling, trust pillars, and high-conversion collection showcases.  
**Depends on**: Phase 2  
**Requirements**: STOR-01, STOR-02, STOR-03, STOR-04  
**Success Criteria** (what must be TRUE):
  1. Hero section displays atmospheric harvest imagery with responsive typography, certification pills, and dual shop CTAs.
  2. 4-pillar trust marquee highlights ethical sourcing, carbon-neutral shipping, 30-day returns, and concierge services.
  3. "Sanctuary Harvest" curated product showcase renders with secondary image hover-swap and terroir origin badges.
  4. Brand storytelling section educates shoppers on GOTS organic peace silk and chemical-free botanical dye processes.
**Plans**: 2 plans

Plans:
- [x] 03-01: Build Hero banner, 4-pillar trust marquee, and brand storytelling components with Botanical Sanctuary styling.
- [x] 03-02: Build curated harvest showcase grid with product card interactions (hover flip, swatches, quick-add triggers) wired to database queries.

---

### Phase 4: Catalog Browsing & Faceted Collection Discovery
**Goal**: Build the high-performance Product Listing Page (PLP) with real-time faceted filtering, grid density switcher, and hover interactions.  
**Depends on**: Phase 3  
**Requirements**: CAT-01, CAT-02, CAT-03, CAT-04, CAT-05  
**Success Criteria** (what must be TRUE):
  1. Shoppers can switch between 2-Column (Editorial), 3-Column (Standard), and 4-Column (Dense) layouts with smooth client transitions.
  2. Multi-select faceted filter drawer allows simultaneous filtering by category, conscious fabric, color family, size, and in-stock status.
  3. Product cards display color swatch dots that swap image previews on hover/click, and quick-add size pills for 1-click addition to bag.
  4. Wishlist heart button provides immediate animated feedback and updates the header wishlist badge.
**Plans**: 2 plans

Plans:
- [x] 04-01: Implement PLP layout with 2/3/4 column density switcher and faceted filter drawer sidebar using URL search params.
- [x] 04-02: Implement interactive Product Card component with image flip, dynamic swatch swapping, hover size pills, and wishlist store.

---

### Phase 5: Dual-Column Sticky Product Detail Page (PDP)
**Goal**: Deliver the sensory-rich Product Detail Page with image zoom, interactive variant selectors, sticky buy box, and botanical provenance accordions.  
**Depends on**: Phase 4  
**Requirements**: PROD-01, PROD-02, PROD-03, PROD-04, PROD-05  
**Success Criteria** (what must be TRUE):
  1. Desktop view features a sticky right-hand buy box alongside a 4-thumbnail gallery rail with high-res hover zoom.
  2. Variant selections (circular color swatches and size buttons) reactively update price, SKU, live stock counter, and image gallery.
  3. Sensorial transparency accordions display verified GOTS organic seals, terroir origin accords, and Klarna/Afterpay installment breakdown.
  4. Mobile view displays a sticky bottom buy bar appearing on scroll past the primary Add-to-Bag button for friction-free checkout.
**Plans**: 2 plans

Plans:
- [x] 05-01: Implement PDP responsive layout with gallery rail, high-res hover zoom, and sticky buy box container.
- [x] 05-02: Implement variant state management, stock indicator, transparency accordions, Klarna breakdown, and mobile sticky bottom bar.

---

### Phase 6: Slide-Over Cart Drawer, Redis State & In-Cart Upsells
**Goal**: Build the frictionless slide-over cart drawer powered by sub-5ms Redis state, $500 free shipping progress meter, and botanical upsell engine.  
**Depends on**: Phase 5  
**Requirements**: CART-01, CART-02, CART-03, CART-04, CART-05  
**Success Criteria** (what must be TRUE):
  1. Slide-over cart drawer opens smoothly from header or any quick-add action with animated backdrop.
  2. Dynamic free shipping progress meter tracks order balance against the $500 threshold with animated milestones (*"Only $72 away from Complimentary Organic Delivery"*).
  3. Line items can be incremented, decremented, or removed with optimistic UI updates and sub-5ms Redis persistence.
  4. In-cart upsell carousel offers complementary botanical items (e.g., Silk Care Wash) for 1-click addition directly inside the drawer.
**Plans**: 2 plans

Plans:
- [x] 06-01: Implement global cart Zustand store, Redis-backed cart API routes/Server Actions, and slide-over drawer UI with backdrop.
- [x] 06-02: Implement dynamic $500 free shipping progress meter, line item quantity controls, and in-cart smart upsell carousel.

---

### Phase 7: Checkout Engine, Dual Payment Gateways & Stock Reservation
**Goal**: Complete the checkout workflow with atomic inventory reservation, Stripe Elements (Cards, Apple Pay, Klarna), and Razorpay (India UPI/NetBanking).  
**Depends on**: Phase 6  
**Requirements**: CHK-01, CHK-02, CHK-03, CHK-04, CHK-05  
**Success Criteria** (what must be TRUE):
  1. Checkout page collects shipping/billing addresses with Zod schema validation and calculates accurate taxes and shipping.
  2. Redis Lua atomic reservation decrements available stock for 15 minutes during checkout initiation, preventing overselling.
  3. Stripe Elements processes international credit cards, Apple Pay, and Klarna installments; Razorpay processes domestic Indian UPI and NetBanking.
  4. Webhook handlers verify signatures, commit orders and order items to MySQL, release/finalize stock, and direct users to an order confirmation screen.
**Plans**: 3 plans

Plans:
- [x] 07-01: Implement multi-step Checkout UI with address forms, order summary sidebar, and Zod validation.
- [x] 07-02: Implement Redis Lua inventory reservation service to lock stock atomically during checkout initiation.
- [x] 07-03: Integrate Stripe Elements and Razorpay SDKs, secure webhook routes, and build the botanical Order Confirmation page.

---

### Phase 8: User Accounts, VIP Wonders Circle & Order History
**Goal**: Implement passwordless authentication and customer loyalty dashboard.  
**Depends on**: Phase 7  
**Requirements**: ACC-01, ACC-02, ACC-03  
**Success Criteria** (what must be TRUE):
  1. Customers can sign in without passwords via Auth.js magic email links or Google OAuth.
  2. Account dashboard displays order history with items, prices, tracking numbers, and saved addresses.
  3. VIP Wonders Circle widget tracks loyalty points and displays current tier perks (Silver Sage, Golden Ochre, Obsidian Sanctum).
**Plans**: 2 plans

Plans:
- [x] 08-01: Configure Auth.js v5 with passwordless email magic link and Google OAuth provider.
- [x] 08-02: Build customer Account Dashboard with order history tracking, address book management, and VIP Wonders Circle loyalty meter.

---

### Phase 9: Hostinger Cloud Standalone Production Deployment & Optimization
**Goal**: Configure production standalone deployment on Hostinger Cloud with PM2 cluster, LiteSpeed/Nginx reverse proxy, and Cloudflare R2 media CDN.  
**Depends on**: Phase 8  
**Requirements**: OPS-01, OPS-02, OPS-03  
**Success Criteria** (what must be TRUE):
  1. `next build` generates a standalone bundle that runs smoothly under Node.js with memory consumption < 250MB.
  2. PM2 configuration (`ecosystem.config.cjs`) manages clustered processes with automatic restart and log rotation.
  3. Cloudflare R2 media pipeline and edge caching rules verified with sub-1.2s LCP on Lighthouse audit.
**Plans**: 2 plans

Plans:
- [x] 09-01: Configure PM2 cluster configuration (`ecosystem.config.cjs`), deployment scripts, and production environment validation.
- [x] 09-02: Configure Cloudflare R2 asset pipeline, custom domain CDN mapping (`cdn.wondersgirl.com`), and verify Core Web Vitals.

---

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|---|:---:|:---:|:---:|
| 1. Foundation & Botanical Sanctuary Design Tokens | 2/2 | Completed | 2026-11-27 |
| 2. Relational Data Layer, Redis Caching & Product Seeding | 2/2 | Completed | 2026-11-27 |
| 3. Botanical Flagship Storefront & Trust Architecture | 2/2 | Completed | 2026-11-27 |
| 4. Catalog Browsing & Faceted Collection Discovery | 2/2 | Completed | 2026-11-27 |
| 5. Dual-Column Sticky Product Detail Page (PDP) | 2/2 | Completed | 2026-11-27 |
| 6. Slide-Over Cart Drawer, Redis State & In-Cart Upsells | 2/2 | Completed | 2026-11-27 |
| 7. Checkout Engine, Dual Payment Gateways & Stock Reservation | 3/3 | Completed | 2026-11-27 |
| 8. User Accounts, VIP Wonders Circle & Order History | 2/2 | Completed | 2026-11-27 |
| 9. Hostinger Cloud Standalone Production Deployment & Optimization | 2/2 | Completed | 2026-11-27 |
