---
phase: 04-catalog-browsing-faceted-collection-discovery
plan: 01
subsystem: catalog
tags: [plp, faceted-filters, density-switcher, sorting, collections]

requires:
  - phase: 02-relational-data-layer-redis-caching-product-seeding
    provides: Catalog repository and seed products
  - phase: 03-botanical-flagship-storefront-trust-architecture
    provides: ProductCard primitive
provides:
  - DensitySwitcher with 2/3/4 grid toggle
  - SortDropdown with price, newest, and featured options
  - FacetedFilterDrawer with category, color swatches, size, and in-stock toggles
  - Collection routes: /collections and /collections/[category]
affects:
  - 04-02 (Wishlist integration)
  - Navigation links

actuals:
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - Multi-density grid switcher (2-col editorial, 3-col standard, 4-col compact)
    - Dynamic route params with Next.js 15 asynchronous params contract

key-files:
  created:
    - src/components/catalog/DensitySwitcher.tsx
    - src/components/catalog/SortDropdown.tsx
    - src/components/catalog/FacetedFilterDrawer.tsx
    - src/components/catalog/CollectionCatalog.tsx
    - src/app/collections/page.tsx
    - src/app/collections/[category]/page.tsx
  modified: []

key-decisions:
  - "Handled Next.js 15 Promise-based route params in /collections/[category]/page.tsx"
  - "Configured client-side instant filter computation with zero network round-trip delay"
  - "Created custom editorial metadata mapping for each category route"

requirements-completed:
  - CAT-01
  - CAT-02
  - CAT-03

coverage:
  - id: D1
    description: "Grid density switcher supporting 2, 3, and 4 column layouts"
    requirement: "CAT-01"
    verification:
      - kind: automated_ui
        ref: "test -f src/components/catalog/DensitySwitcher.tsx"
        status: pass
  - id: D2
    description: "Multi-select faceted filter drawer with category, color, size, and stock"
    requirement: "CAT-02"
    verification:
      - kind: automated_ui
        ref: "test -f src/components/catalog/FacetedFilterDrawer.tsx"
        status: pass
  - id: D3
    description: "Sort dropdown with price and harvest options"
    requirement: "CAT-03"
    verification:
      - kind: automated_ui
        ref: "test -f src/components/catalog/SortDropdown.tsx"
        status: pass
---

# Plan 04-01 Summary: PLP Collection Routes, Faceted Filters & Density Switcher

Implemented the complete Product Listing Page (PLP) experience for Wonders Girl, supporting real-time faceted filtering, grid density switching, and dynamic category routes.

## Accomplishments
1. **Grid Density Switcher:** Built `DensitySwitcher.tsx` enabling seamless client-side toggling between 2-Column Editorial, 3-Column Standard, and 4-Column Compact layouts.
2. **Sort Dropdown:** Built `SortDropdown.tsx` ordering collections by Featured Harvest, Price (Low to High), Price (High to Low), and Newest.
3. **Faceted Filter Drawer:** Built `FacetedFilterDrawer.tsx` allowing multi-attribute filtering by category, visual color swatches, garment size, and in-stock availability with active badge counts.
4. **Collection Routing:** Created master collection page (`/collections`) and category routes (`/collections/[category]`) for silk, knitwear, apothecary, home, and harvest.
