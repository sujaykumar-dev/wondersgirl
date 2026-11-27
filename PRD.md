# Wonders Girl — Product Requirements Document (PRD)

> **Document Version:** 1.0.0  
> **Status:** Approved / In Progress  
> **Confirmed Design Direction:** **Design 3 — Botanical Sanctuary (Organic Wellness & Mindful Living)**  
> **Target Launch:** Q1 2027  
> **Lead Architecture:** Senior Systems Engineer & Product Architecture Team  
> **Project Directory:** `/mnt/data/Projects/wondersgirl`

---

## 1. Executive Summary & Brand Positioning

**Wonders Girl** (`wondersgirl.com`) is a premium direct-to-consumer (D2C) e-commerce storefront dedicated to mindful women's lifestyle, organic peace silks, conscious knitwear, and holistic self-care rituals.

Following the forensic quarantine and decommissioning of an unmaintained legacy WordPress/WooCommerce site, Wonders Girl is being built completely from scratch as a modern, high-performance, and resilient headless e-commerce flagship. 

The site adopts **Design Concept 3: Botanical Sanctuary**, inspired by world-class benchmarks like **Aesop, Flamingo Estate, Ilia Beauty, and Goop**. The user experience prioritizes:
1. **Sensorial Storytelling & Transparency:** Raw material origin stamps (*"Wild Forest Silk · Provence"*), GOTS Organic certification seals, and botanical dye integrity.
2. **Frictionless Commercial Conversion:** Sub-second page loads, slide-over cart drawer with dynamic free shipping progress, instant size selectors, and one-click express payment.
3. **Dual-Theme Elegance:** Unbleached Raw Sand & Sage Green for daytime shopping; Forest Obsidian & Pale Sage for soothing nighttime exploration.

---

## 2. User Personas

| Persona | Demographics & Mindset | Core Motivations & Pain Points | Key Platform Requirements |
| :--- | :--- | :--- | :--- |
| **Clara (The Mindful Purist)** | Age 32 · Tech Product Manager · San Francisco / London | Seeks non-toxic materials and radical supply chain transparency. Skeptical of greenwashing. | Traceability accords on PDP, GOTS certification badges, botanical dye documentation. |
| **Eleanor (The Luxury Ritualist)** | Age 39 · Creative Director · New York / Paris | Prioritizes craftsmanship, tactile weight (22-momme silk), and timeless styling over fast fashion. | Editorial Lookbook with interactive hotspots, high-res texture zoom, bespoke unboxing experience. |
| **Priya (The Dynamic Trendsetter)** | Age 28 · Founder · Mumbai / Dubai | Mobile-first shopper. Wants instant checkout, multi-currency support (INR/USD), and local payment methods (UPI/Cards). | Mobile thumb-zone sticky buy bar, sub-second checkout, Apple Pay / Razorpay UPI integrations. |

---

## 3. Product Features & Functional Requirements

### 3.1. Storefront & Product Discovery

- **FR-101: Botanical Flagship Homepage**
  - Atmospheric hero banner featuring the seasonal harvest capsule (*"Nurtured by Nature, Crafted with Intention"*).
  - 4-pillar trust architecture: Ethical Sourcing, Carbon-Neutral Shipping, 30-Day Easy Returns, Personal Concierge.
  - "Sanctuary Harvest" curated product showcase with secondary image hover-flip, color swatch previews, and instant-add size buttons.
  - Customer social proof and verified buyer testimonials.

- **FR-102: Product Listing Page (PLP) & Collection Grid**
  - **Faceted Filter Drawer/Sidebar:** Multi-select filtering by *Category* (Silk Dresses, Knitwear, Robes, Apothecary), *Size* (XS, S, M, L, XL), *Color Family* (Sage, Sand, Clay, Noir), *Conscious Fabric Certification*, and *In-Stock Only*.
  - **Grid Density Switcher:** Real-time client toggle between **2-Column Editorial View**, **3-Column Standard View**, and **4-Column High-Density View**.
  - **Product Card Architecture:**
    - Dual-image lifestyle hover flip.
    - Hover quick-size pill row for one-click add to bag without leaving the listing.
    - Interactive color swatch dots that swap preview images on click.
    - Wishlist heart button with animated feedback and live badge counter.
    - Origin terroir stamps (*"Wild Forest Silk · Provence"*, *"Regenerative Alpaca · Highlands"*).

- **FR-103: Product Detail Page (PDP)**
  - **Dual-Column Sticky Architecture:**
    - Left Column: 4-thumbnail gallery rail + high-res main image with hover zoom.
    - Right Column: Sticky buy box with review score (*"★ 4.94 · 342 Reviews"*), current price, strikethrough price, and Klarna/Afterpay installment breakdown.
  - **Interactive Variant Selectors:**
    - Circular color swatches updating active shade text (*"Champagne Silk"*, *"Rose Terracotta"*, *"Noir Black"*).
    - Size pill buttons with live stock alerts (*"Only 3 left in Size M"*).
    - Trigger link opening the interactive **Size & Fit Guide Modal**.
  - **Quantity Stepper & CTAs:**
    - Increment (`+`), decrement (`−`), and primary "Add to Bag" button with customized variant payload.
    - Secondary "Buy with 1-Click" shortcut.
  - **Sticky Bottom Buy Bar:** Automatically slides into viewport when scrolling past the main buy box on both desktop and mobile.
  - **Structured Accordions:**
    - *Fabric & Conscious Craft* (100% Grade 6A Organic Mulberry Silk, OEKO-TEX Standard 100).
    - *Size & Model Measurements* (Height, Bust, Waist, Hips, Fit advice).
    - *Complimentary Shipping & Returns* (Carbon-neutral courier, 30-day pre-paid returns).

- **FR-104: Interactive Lookbook ("Shop the Look")**
  - High-fashion lifestyle editorial photography with interactive pulsing pinpoint markers.
  - Clicking/hovering on pins opens floating product popover cards with thumbnail, price, and instant quick-add button.

---

### 3.2. Commercial Funnel & Cart Architecture

- **FR-201: Slide-Over AJAX Cart Drawer**
  - Slide-out drawer accessible from any page without navigation reload.
  - **Dynamic Free Shipping Progress Meter:** Visual progress bar against a $500 threshold calculating remaining balance in real time.
  - **Cart Item Management:** Thumbnail, title, selected variant, price, in-cart quantity stepper (`−` / `+`), and item removal.
  - **Smart In-Cart Cross-Sell (Upsell):** "Complete The Ritual" one-click add accessory card (e.g., Pure Mulberry Silk Ribbon).
  - **Transparent Summary:** Subtotal, estimated tax, free shipping status, and total.
  - **Express Checkout Shortcuts:** Direct Apple Pay and Shop Pay action buttons.

- **FR-202: Checkout & Payment Processing**
  - Multi-currency engine (USD as default, EUR, GBP, and INR with geo-IP auto-detection).
  - Secure integration with **Stripe** (Credit Cards, Apple Pay, Google Pay) and **Razorpay** (UPI, NetBanking, RuPay for Indian customers).
  - Guest checkout with optional account creation post-purchase.
  - Automatic discount and promo code validation.

---

### 3.3. Customer Account & VIP Retention ("The Wonders Circle")

- **FR-301: Authentication & Profiles**
  - Frictionless passwordless authentication (Magic Links via Email) + OAuth (Google & Apple Sign-In).
  - Customer dashboard: Order history with live courier tracking, saved delivery addresses, and saved payment methods.
  - Persistent Wishlist synchronized across devices upon login.

- **FR-302: VIP Member Privileges**
  - Early 24-hour access to private seasonal harvest drops.
  - Complimentary monogramming requests on silk robes.
  - Virtual 1-on-1 stylist consultation booking.

---

## 4. Non-Functional Requirements (NFR)

### 4.1. Performance & Core Web Vitals
- **NFR-101:** Largest Contentful Paint (LCP) ≤ 1.2 seconds on 4G connections.
- **NFR-102:** Cumulative Layout Shift (CLS) ≤ 0.02 (strict zero visual jumping).
- **NFR-103:** First Input Delay / Interaction to Next Paint (INP) ≤ 80 milliseconds.
- **NFR-104:** Next.js Static Regeneration (ISR) for collection and product catalog pages ensuring instant edge cache delivery.

### 4.2. Security & Compliance
- **NFR-201:** Zero PHP or unmaintained WordPress footprint, eliminating lateral traversal and remote file upload vulnerabilities.
- **NFR-202:** Strict Content Security Policy (CSP), HTTP Strict Transport Security (HSTS), and XSS prevention headers.
- **NFR-203:** PCI-DSS Level 1 compliance via tokenized Stripe/Razorpay payment elements (zero raw credit card data stored locally).
- **NFR-204:** Rate limiting on API routes (checkout, auth, cart mutations) using Redis token-bucket algorithm.

### 4.3. Accessibility & Responsiveness
- **NFR-301:** WCAG 2.1 Level AA conformance across both Light and Dark themes.
- **NFR-302:** Full keyboard navigation support (Tab, Enter, Escape) for all modals, drawers, and accordions.
- **NFR-303:** Mobile-first responsive layout tested across iOS Safari, Android Chrome, and modern desktop browsers (100% viewport fluidity).

---

## 5. Success Metrics & KPIs

| Metric | Target Goal | Measurement Frequency |
| :--- | :--- | :--- |
| **Storefront Conversion Rate** | > 3.2% (Industry benchmark: 1.8%) | Weekly |
| **Average Order Value (AOV)** | > $260.00 | Monthly |
| **Cart-to-Checkout Completion** | > 68% | Weekly |
| **Product Return Rate** | < 11% (aided by Fit Advisor & Size Guide) | Monthly |
| **Lighthouse Performance Score** | 95+ (Performance, SEO, Best Practices, A11y) | Automated CI/CD |
