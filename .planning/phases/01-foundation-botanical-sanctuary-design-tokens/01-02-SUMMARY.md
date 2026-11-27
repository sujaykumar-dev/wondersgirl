---
phase: 01-foundation-botanical-sanctuary-design-tokens
plan: 02
subsystem: ui
tags: [tailwind, design-tokens, botanical-sanctuary, fonts, layout, theme-toggle]

requires:
  - phase: 01-foundation-botanical-sanctuary-design-tokens
    provides: Next.js standalone App Router scaffold
provides:
  - Complete Botanical Sanctuary CSS design tokens (:root and .dark)
  - Google Fonts (Cormorant Garamond display + Plus Jakarta Sans transactional UI)
  - Global responsive layout shell (AnnouncementBar, Header, MobileNav, Footer)
  - ThemeProvider and ThemeToggle with zero-FOUC script and localStorage persistence
affects:
  - Phase 3 (Storefront Homepage)
  - Phase 4 (PLP Catalog)
  - Phase 5 (PDP)
  - all storefront UI components

actuals:
  tasks: 4
  commits: 1

tech-stack:
  added:
    - Cormorant Garamond (next/font/google)
    - Plus Jakarta Sans (next/font/google)
  patterns:
    - CSS custom properties mapped to semantic luxury color scales
    - Client-side theme provider with anti-FOUC inline script
    - Responsive slide-out mobile navigation drawer

key-files:
  created:
    - src/app/globals.css
    - src/components/theme/ThemeProvider.tsx
    - src/components/theme/ThemeToggle.tsx
    - src/components/layout/AnnouncementBar.tsx
    - src/components/layout/Header.tsx
    - src/components/layout/MobileNav.tsx
    - src/components/layout/Footer.tsx
  modified:
    - src/app/layout.tsx
    - src/app/page.tsx

key-decisions:
  - "Configured unbleached Raw Sand (#F4EFE6) and Sage (#4E604A) for daytime and Forest Obsidian (#121613) for nighttime browsing"
  - "Used Cormorant Garamond for luxury serif display titles and Plus Jakarta Sans for high-legibility transactional buttons and prices"
  - "Implemented anti-FOUC inline script inside ThemeProvider to ensure zero theme flicker on refresh"

requirements-completed:
  - FOUN-02
  - FOUN-03
  - FOUN-04
  - FOUN-05

coverage:
  - id: D1
    description: "Botanical Sanctuary CSS tokens configured for Light and Dark themes"
    requirement: "FOUN-02"
    verification:
      - kind: unit
        ref: "grep --wg-accent-sage src/app/globals.css"
        status: pass
  - id: D2
    description: "Google Fonts Cormorant Garamond & Plus Jakarta Sans configured in layout.tsx"
    requirement: "FOUN-03"
    verification:
      - kind: automated_ui
        ref: "npm run build"
        status: pass
  - id: D3
    description: "Global Layout shell with AnnouncementBar, Header, and Footer"
    requirement: "FOUN-04"
    verification:
      - kind: automated_ui
        ref: "curl -s http://localhost:3000"
        status: pass
  - id: D4
    description: "Interactive theme toggle with localStorage persistence and dark mode verification"
    requirement: "FOUN-05"
    verification:
      - kind: automated_ui
        ref: "chrome-devtools-mcp take_screenshot"
        status: pass
---

# Plan 01-02 Summary: Botanical Sanctuary Design Tokens, Typography & Layout Shell

Successfully implemented the confirmed **Design 3: Botanical Sanctuary** visual system, Google Fonts typography scales, dual-theme switcher, and responsive layout chrome.

## Accomplishments
1. **Design Token Scale:** Authored `src/app/globals.css` with semantic color variables for Light Theme (*Warm Sand* `#F4EFE6`, *Sage* `#4E604A`, *Clay* `#A6634E`) and Dark Theme (*Forest Obsidian* `#121613`, *Pale Sage* `#809B7A`, *Amber Ochre* `#E0AB57`), paired with 16px soft radii.
2. **Typography System:** Configured `next/font/google` in `src/app/layout.tsx` for *Cormorant Garamond* (editorial display headings) and *Plus Jakarta Sans* (transactional UI and body copy).
3. **Dual-Theme Provider & Switcher:** Built `ThemeProvider.tsx` and `ThemeToggle.tsx` featuring instant `.dark` class injection, anti-FOUC pre-hydration script, and persistent localStorage sync.
4. **Storefront Chrome:** Built `AnnouncementBar.tsx` ($500 free shipping alert), `Header.tsx` (brand emblem, desktop links, search, wishlist badge, cart counter, theme toggle), `MobileNav.tsx` (slide-over drawer), and `Footer.tsx` (newsletter, terroir transparency, sustainability credentials).
5. **Visual Verification:** Captured live screenshots of both Light and Dark themes via Chrome DevTools MCP.
