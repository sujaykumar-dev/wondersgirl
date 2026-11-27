---
phase: 02-relational-data-layer-redis-caching-product-seeding
plan: 01
subsystem: database
tags: [drizzle-orm, mysql2, drizzle-kit, schema, migrations]

requires:
  - phase: 01-foundation-botanical-sanctuary-design-tokens
    provides: Next.js 15 App Router scaffold
provides:
  - 9 normalized relational tables in src/db/schema.ts
  - Drizzle Kit migration pipeline with verified SQL output in drizzle/
  - Connection pool and graceful fallback client in src/db/index.ts
affects:
  - 02-02 (Seeding and Catalog Repository)
  - Phase 4 (PLP Catalog)
  - Phase 5 (PDP)
  - Phase 7 (Checkout)

actuals:
  tasks: 3
  commits: 1

tech-stack:
  added:
    - drizzle-orm
    - mysql2
    - drizzle-kit
    - tsx
    - dotenv
  patterns:
    - Normalized e-commerce MySQL schema with foreign keys and compound indexes
    - Multi-tenant connection pooling with ping verification and non-blocking fallback

key-files:
  created:
    - src/db/schema.ts
    - src/db/index.ts
    - drizzle.config.ts
    - drizzle/0000_parallel_cargill.sql
  modified:
    - package.json

key-decisions:
  - "Used Drizzle ORM over Prisma to ensure <10MB RAM usage on Hostinger Cloud containers"
  - "Configured unsigned integer cents (price_cents) to eliminate floating-point currency drift"
  - "Implemented dual-tier inventory locking columns (quantity_available and quantity_reserved)"

requirements-completed:
  - DATA-01
  - DATA-02

coverage:
  - id: D1
    description: "Normalized MySQL schema defined for 9 tables with foreign keys and indexes"
    requirement: "DATA-01"
    verification:
      - kind: unit
        ref: "npx drizzle-kit generate"
        status: pass
  - id: D2
    description: "Drizzle Kit migrations configured and migration SQL generated"
    requirement: "DATA-02"
    verification:
      - kind: unit
        ref: "test -f drizzle/0000_parallel_cargill.sql"
        status: pass
---

# Plan 02-01 Summary: Drizzle ORM Relational Schema & Migration Tooling

Implemented the complete relational database architecture for Wonders Girl using Drizzle ORM and MySQL 8.0/MariaDB drivers, verified with automated migration generation.

## Accomplishments
1. **Relational Schema Definition:** Authored `src/db/schema.ts` defining 9 core tables: `categories`, `products`, `variants`, `inventory`, `users`, `orders`, `order_items`, `carts`, and `cart_items`, with relational link models.
2. **Precision Currency & Inventory Modeling:** Modeled all prices as unsigned integers in cents (`price_cents`) and implemented two-tier concurrency fields (`quantity_available`, `quantity_reserved`).
3. **Migration Pipeline:** Configured `drizzle.config.ts` and successfully generated `drizzle/0000_parallel_cargill.sql` covering all tables, unique constraints, and indexes.
4. **Connection Pool:** Implemented `src/db/index.ts` with connection pooling, keep-alive tuning, and non-blocking connection checks.
