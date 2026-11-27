# Requirements: Wonders Girl Flagship E-Commerce

**Defined:** 2026-11-27  
**Core Value:** Provide a serene, tactile, high-conversion shopping experience that pairs radical transparency (terroir stamps, GOTS seals) with sub-second page loads, instant cart operations, and zero-inventory-drift checkout.

---

## v1 Requirements

### 1. Foundation & Botanical Design Tokens (FOUN)
- [x] **FOUN-01**: Next.js 15 App Router scaffolded with TypeScript strict mode and `output: 'standalone'` configuration.
- [x] **FOUN-02**: Botanical Sanctuary CSS custom properties configured for Light Theme (*Warm Sand* `#F4EFE6`, *Sage* `#4E604A`, *Clay* `#A6634E`) and Dark Theme (*Forest Obsidian* `#121613`, *Pale Sage* `#809B7A`).
- [x] **FOUN-03**: Google Fonts integration for *Cormorant Garamond* (editorial display headings) and *Plus Jakarta Sans* (transactional UI).
- [x] **FOUN-04**: Global responsive Layout shell with announcement bar, brand emblem header, slide-in mobile navigation drawer, and footer.
- [x] **FOUN-05**: Interactive Light/Dark theme toggle with zero layout shift and local storage persistence.

### 2. Database Schema & Data Layer (DATA)
- [x] **DATA-01**: Drizzle ORM schema defined for MySQL (`users`, `products`, `variants`, `inventory`, `orders`, `order_items`, `carts`).
- [x] **DATA-02**: Drizzle Kit migrations configured to initialize and update Hostinger MySQL database tables.
- [x] **DATA-03**: Redis client configured with connection retry logic, error boundaries, and cache serialization helpers.
- [x] **DATA-04**: Database seeder script creating 12+ luxury botanical products with variants (Color/Size), stock quantities, terroir metadata, and lifestyle imagery.

### 3. Storefront Homepage & Trust Architecture (STOR)
- [x] **STOR-01**: Atmospheric Hero banner featuring the seasonal harvest capsule with responsive typography and dual CTA pills.
- [x] **STOR-02**: 4-pillar trust marquee: Ethical Sourcing, Carbon-Neutral Delivery, 30-Day Easy Returns, Personal Concierge.
- [x] **STOR-03**: Curated "Sanctuary Harvest" product showcase section with secondary image hover-swap and terroir origin badges.
- [x] **STOR-04**: Sensorial brand storytelling section highlighting GOTS Organic peace silk and sustainable botanical dye processes.

### 4. Catalog Browsing & Faceted Collection Discovery (CAT)
- [x] **CAT-01**: Collection grid with real-time density switcher supporting 2-Column (Editorial), 3-Column (Standard), and 4-Column (Dense) layouts.
- [x] **CAT-02**: Multi-select faceted filter drawer for *Category*, *Size*, *Conscious Fabric*, *Color Family*, and *In-Stock Only*.
- [x] **CAT-03**: Sorting options by Featured, Price (Low/High), Newest Harvest, and Customer Rating.
- [x] **CAT-04**: Interactive product cards featuring live color swatch preview swapping and quick-add size pill row.
- [x] **CAT-05**: Interactive wishlist heart toggle with micro-animations and persistent header count.

### 5. Product Detail Page (PDP) Experience (PROD)
- [x] **PROD-01**: Dual-column sticky desktop layout with 4-thumbnail gallery rail and main image hover-zoom.
- [x] **PROD-02**: Interactive variant selectors (circular color swatches with active ring, size selector pills, live stock counter).
- [x] **PROD-03**: Sensorial transparency accordions detailing Fabric Composition, GOTS Certification, Terroir Origin, and Care Guide.
- [x] **PROD-04**: Klarna/Afterpay installment calculation breakdown displayed beneath price.
- [x] **PROD-05**: Mobile sticky bottom buy bar appearing on scroll past the primary Add-to-Bag button for effortless mobile conversion.

### 6. Slide-Over Cart Drawer & Upsell Engine (CART)
- [x] **CART-01**: Global slide-over cart drawer with smooth enter/exit animations and backdrop blur.
- [x] **CART-02**: Dynamic free shipping progress meter calculating remaining balance to $500 threshold with encouraging milestone messages.
- [x] **CART-03**: Cart item quantity manipulation (increment, decrement, remove) with optimistic client updates and sub-5ms Redis synchronization.
- [x] **CART-04**: One-click in-cart upsell carousel (e.g., Silk Wash, Linen Mist) allowing immediate addition to bag without navigating away.
- [x] **CART-05**: Direct checkout launch button showing item count and real-time calculated subtotal.

### 7. Checkout Engine & Payment Processing (CHK)
- [ ] **CHK-01**: Multi-step checkout screen capturing shipping/billing addresses with Zod runtime validation.
- [ ] **CHK-02**: Atomic Redis Lua inventory reservation locking stock for 15 minutes upon checkout initiation to eliminate overselling.
- [ ] **CHK-03**: Stripe Elements integration for international credit/debit cards, Apple Pay, Google Pay, and Klarna.
- [ ] **CHK-04**: Razorpay payment gateway integration for seamless domestic Indian UPI, NetBanking, and RuPay cards.
- [ ] **CHK-05**: Webhook listeners to finalize order records in MySQL, release/commit stock, and route to visual order confirmation.

### 8. User Accounts & VIP Wonders Circle (ACC)
- [ ] **ACC-01**: Passwordless magic link and Google OAuth authentication using Auth.js (NextAuth v5).
- [ ] **ACC-02**: Customer account dashboard showing order history, tracking numbers, and saved shipping addresses.
- [ ] **ACC-03**: VIP Wonders Circle tier progress widget calculating points and unlocking exclusive seasonal benefits.

### 9. Hostinger Cloud Standalone Production Deployment (OPS)
- [ ] **OPS-01**: Production build verification with `output: 'standalone'` ensuring lean <250MB RAM footprint.
- [ ] **OPS-02**: PM2 cluster configuration file (`ecosystem.config.cjs`) with automatic restart and health monitoring.
- [ ] **OPS-03**: Cloudflare R2 media CDN pipeline and edge caching rules verified with sub-1.2s LCP.

---

## v2 Requirements (Deferred)
- **V2-01**: Multi-currency automatic geolocation switcher (USD, EUR, GBP, AED) with live forex conversion.
- **V2-02**: Interactive Lookbook with clickable visual hotspot shopping tags.
- **V2-03**: Automated recurring subscription replenishment for apothecary and botanical skincare products.
- **V2-04**: AI-powered personal botanical stylist chat concierge.

---

## Out of Scope
| Feature | Reason |
| :--- | :--- |
| **Legacy WordPress Sync** | Compromised legacy plugins and database structures were permanently retired. |
| **Native Mobile App Builds** | Responsive PWA web experience delivers required conversion speed without App Store overhead. |
| **Multi-Vendor Marketplace** | Wonders Girl is an exclusive, vertically integrated luxury D2C brand. |

---

## Traceability Matrix

| Requirement | Phase | Status |
| :--- | :--- | :--- |
| FOUN-01, FOUN-02, FOUN-03, FOUN-04, FOUN-05 | Phase 1: Foundation & Botanical Design Tokens | Completed |
| DATA-01, DATA-02, DATA-03, DATA-04 | Phase 2: Relational Data Layer & Redis Seeding | Completed |
| STOR-01, STOR-02, STOR-03, STOR-04 | Phase 3: Botanical Flagship Storefront | Completed |
| CAT-01, CAT-02, CAT-03, CAT-04, CAT-05 | Phase 4: Catalog & Faceted Collection Discovery | Completed |
| PROD-01, PROD-02, PROD-03, PROD-04, PROD-05 | Phase 5: Dual-Column Sticky Product Detail Page | Completed |
| CART-01, CART-02, CART-03, CART-04, CART-05 | Phase 6: Slide-Over Cart Drawer & Upsell Engine | Completed |
| CHK-01, CHK-02, CHK-03, CHK-04, CHK-05 | Phase 7: Checkout Engine & Dual Payment Gateways | Completed |
| ACC-01, ACC-02, ACC-03 | Phase 8: User Accounts & VIP Wonders Circle | Completed |
| OPS-01, OPS-02, OPS-03 | Phase 9: Hostinger Standalone Cloud Deployment | Completed |
