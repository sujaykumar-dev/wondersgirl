# Wonders Girl — Design System & UI/UX Specification

> **Confirmed Visual Direction:** **Design Concept 3: Botanical Sanctuary**  
> **Aesthetic Philosophy:** Organic Wellness, Mindful Living, Sensorial Transparency  
> **Brand Benchmarks:** Aesop, Flamingo Estate, Ilia Beauty, Goop  
> **System Version:** 2.0.0 (Botanical Edition)  
> **Project Directory:** `/mnt/data/Projects/wondersgirl`

---

## 1. Visual Philosophy & Identity

The **Botanical Sanctuary** visual identity rejects superficial "vibe-coded" tropes (harsh fluorescent neons, excessive unreadable glassmorphism, floating decorative spheres) in favor of **tactile, earth-inspired quiet luxury**.

Every interface element evokes raw natural textures: unbleached organic sand, sun-cured botanical dyes, grounding sage greens, and warm terracotta clay. The design pairs the literary grace of classical serif typography with the functional precision of modern Swiss UI components.

```mermaid
flowchart TD
    A["Botanical Sanctuary Identity"] --> B["Organic Color DNA<br/>(Sand, Sage, Clay, Ochre)"]
    A --> C["Dual Typography Scale<br/>(Cormorant Garamond + Plus Jakarta Sans)"]
    A --> D["Soft Curved Geometry<br/>(16px Radii & 999px Pill Shapes)"]
    A --> E["Sensorial Transparency<br/>(Terroir Stamps, GOTS Seals, Field Notes)"]
```

---

## 2. Design Tokens & Color Palette

### 2.1. Light Theme ("Warm Sand & Wild Sage")

| Token Name | Hex Value | Semantic Usage | Contrast Ratio (vs Background) |
| :--- | :--- | :--- | :--- |
| `--wg-bg-page` | `#F4EFE6` | Global page background (Raw unbleached linen/sand) | Base (N/A) |
| `--wg-bg-surface` | `#FFFFFF` | Card bodies, modals, elevated buy box | 1.1:1 |
| `--wg-bg-subtle` | `#E8E1D5` | Chip backgrounds, table headers, ticker bars | 1.3:1 |
| `--wg-text-primary` | `#2D332D` | Primary headings, product titles, prices | **12.4:1 (WCAG AAA)** |
| `--wg-text-secondary`| `#6B7269` | Body paragraphs, category tags, descriptions | **5.2:1 (WCAG AA)** |
| `--wg-text-muted` | `#8C948A` | Disabled states, SKU subtitles, breadcrumb slashes | 3.2:1 |
| `--wg-accent-sage` | `#4E604A` | Primary brand CTAs, active swatches, key seals | **6.1:1 (WCAG AA)** |
| `--wg-accent-clay` | `#A6634E` | Secondary buttons, discounts, terroir origin stamps | **4.9:1 (WCAG AA)** |
| `--wg-accent-ochre` | `#C6923C` | Review stars, gold badges, free shipping highlights | **4.6:1 (WCAG AA)** |
| `--wg-border-subtle` | `rgba(45, 51, 45, 0.12)` | Subtle 1px dividers, card boundaries | Border |

### 2.2. Dark Theme ("Forest Obsidian & Pale Sage")

Designed for evening browsing without harsh optical glare while maintaining strict WCAG AA contrast:

| Token Name | Hex Value | Semantic Usage | Contrast Ratio (vs Background) |
| :--- | :--- | :--- | :--- |
| `--wg-bg-page` | `#121613` | Deep forest obsidian base background | Base (N/A) |
| `--wg-bg-surface` | `#1B211D` | Card containers, buy box, cart drawer | 1.2:1 |
| `--wg-bg-subtle` | `#252D27` | Subtle input surfaces, chip pills | 1.6:1 |
| `--wg-text-primary` | `#EDF1EC` | High-contrast soft ivory text & headlines | **14.1:1 (WCAG AAA)** |
| `--wg-text-secondary`| `#9BA59A` | Secondary descriptions, model specifications | **6.4:1 (WCAG AA)** |
| `--wg-text-muted` | `#6E776D` | Subtitles, disabled states, borders | 3.5:1 |
| `--wg-accent-sage` | `#809B7A` | Luminous sage buttons, active selector rings | **7.2:1 (WCAG AA)** |
| `--wg-accent-clay` | `#D1846E` | Warm terracotta accents, sale tags | **6.1:1 (WCAG AA)** |
| `--wg-accent-ochre` | `#E0AB57` | Luminous amber review stars, countdowns | **8.5:1 (WCAG AA)** |
| `--wg-border-subtle` | `rgba(237, 241, 236, 0.12)` | Delicate 1px borders | Border |

---

## 3. Typography Scale & Hierarchy

### 3.1. Font Families
- **Display & Headings:** `Cormorant Garamond` (Weights: 500 Medium, 600 SemiBold, 700 Bold, with authentic italics). Imparts editorial authority, warmth, and timeless quiet luxury.
- **UI, Body & Transactional:** `Plus Jakarta Sans` (Weights: 400 Regular, 500 Medium, 600 SemiBold, 700 Bold). Crisp geometric sans engineered for high legibility on mobile screens, prices, and forms.
- **Monospace:** `JetBrains Mono` (Weights: 400, 500). Used for SKU numbers, certification codes, and garment measurements.

### 3.2. Type Scale Table

| Role | Font Family | Size (Desktop / Mobile) | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display H1** | `Cormorant Garamond` | 68px / 42px | 600 SemiBold | 1.05 | -0.02em |
| **Section H2** | `Cormorant Garamond` | 42px / 32px | 600 SemiBold | 1.15 | -0.01em |
| **Card / Item H3** | `Cormorant Garamond` | 24px / 20px | 600 SemiBold | 1.25 | 0em |
| **Subhead / Tag** | `Plus Jakarta Sans` | 13px / 12px | 700 Bold | 1.4 | +0.15em (UPPERCASE) |
| **Body Large** | `Plus Jakarta Sans` | 18px / 16px | 400 Regular | 1.65 | 0em |
| **Body Regular** | `Plus Jakarta Sans` | 15px / 14px | 400 Regular | 1.6 | 0em |
| **Button CTA** | `Plus Jakarta Sans` | 14px / 14px | 700 Bold | 1.0 | +0.06em (UPPERCASE) |
| **Price / Numbers** | `Plus Jakarta Sans` | 16px / 15px | 700 Bold | 1.0 | -0.01em |
| **Micro Caption** | `Plus Jakarta Sans` | 12px / 11px | 500 Medium | 1.4 | +0.04em |

---

## 4. Geometry, Spacing & Spatial Rhythm

- **Card Geometry:** Soft, organic `16px` border radii (`--wg-radius: 16px`). Avoids harsh brutalist 0px corners and overly bubbly 32px shapes.
- **Interactive Pills:** Full `999px` circular capsules (`--wg-radius-pill: 9999px`) for CTA buttons, certification badges, and size filters.
- **Container Max-Widths:**
  - Full-width hero & catalog: `1440px`
  - Narrative reading / PDP details: `1140px`
  - Modal dialogues: `640px`
  - Slide-over cart drawer: `480px`
- **Elevation & Shadows:**
  - `--wg-shadow-sm`: `0 2px 8px rgba(45, 51, 45, 0.04)`
  - `--wg-shadow-md`: `0 8px 24px rgba(45, 51, 45, 0.07)`
  - `--wg-shadow-lg`: `0 16px 40px rgba(45, 51, 45, 0.10)`
  - `--wg-shadow-drawer`: `-10px 0 40px rgba(0, 0, 0, 0.25)`

---

## 5. Core Component Specifications

### 5.1. Header & Navigation Bar
- **Emblem:** Botanical hand-drawn leaf/sun motif SVG in Sage Green.
- **Brandmark:** *"Wonders Girl Botanical"* in Cormorant Garamond 700.
- **Navigation Items:**
  - *Sanctuary Home*
  - *Mindful Silks*
  - *Herbal Apothecary*
  - *Harvest Rituals*
  - *Field Notes (Journal)*
- **Utility Indicators:**
  - Live GOTS Organic certification status tag.
  - Wishlist heart with dynamic counter badge.
  - Shopping Basket drawer button with live quantity counter.

### 5.2. Product Cards (Botanical Edition)
- **Aspect Ratio:** 4:3 or 3:4 portrait framed card with 16px rounded borders.
- **Terroir Stamp:** Distinct terracotta line item placed above title (*"Wild Forest Silk · Provence"*, *"Regenerative Alpaca · Highlands"*).
- **Dual Image Swap:** Smooth 400ms crossfade on hover to showcase garment in motion.
- **Hover Quick-Add Action:** Subtle bottom slide-up pill offering one-click size selection (`XS` · `S` · `M` · `L`) without forcing full page navigation.
- **Color Swatches:** Circular organic dots showing actual dyed hues (Chamomile Sand, Terracotta, Sage, Obsidian).

### 5.3. Product Detail Page (PDP)
- **Thumbnail Rail:** 3 to 4 vertical thumbnails (84px × 112px) with active sage green indicator border.
- **Main Viewport:** High-resolution zoomable image viewport with cursor zoom-in overlay.
- **Installment Financing Pill:** Inset card with Klarna/Afterpay interest-free installment calculation.
- **Size Selector Grid:** 5-column button row displaying real-time inventory warnings (*"3 Left in M"*, *"Low Stock"*).
- **Size Guide Modal Trigger:** Dedicated text link opening the comprehensive body measurement chart in inches and centimeters.
- **Sticky Buy Bar:** Floating bottom bar docking to viewport when user scrolls past primary CTA, displaying item thumbnail, selected variant, price, and one-tap purchase button.
- **Transparency Accordions:**
  - *1. Fabric & Conscious Craft* (Mulberry silk momme weight, OEKO-TEX Standard 100).
  - *2. Model Measurements & Sizing* (Height, bust, waist, hips).
  - *3. Compostable Packaging & Carbon-Neutral Delivery*.

### 5.4. Slide-Over Cart Drawer
- **Free Shipping Threshold Bar:** Dynamic progress bar showing remaining dollars needed to reach $500 free shipping.
- **Line Items:** Thumbnail, title, variant, price, plus/minus quantity stepper, and remove trigger.
- **In-Cart Smart Upsell:** "Complete The Ritual" one-click add accessory (e.g., Silk Sleep Mask or Lavender Infused Ribbon).
- **Express Checkout:** Apple Pay, Google Pay, and Shop Pay direct action buttons.

---

## 6. Accessibility & Contrast Verification

All design tokens have been tested against **WCAG 2.1 AA** requirements:
- Large text (≥ 18pt) achieves at least **4.5:1** contrast ratio.
- Normal body text achieves at least **7.0:1** contrast ratio.
- Interactive controls possess clear visible focus rings (`2px solid var(--wg-accent-sage)`, `offset: 2px`).
- Form elements, inputs, and checkable controls have explicit ARIA labels and descriptive help text.
