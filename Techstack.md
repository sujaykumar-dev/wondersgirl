# Wonders Girl — Technology Stack & Infrastructure Architecture

> **Document Version:** 1.0.0  
> **Status:** Final Decision & Architectural Approval  
> **Target Environment:** Hostinger Cloud (Cloud Startup / VPS / LiteSpeed)  
> **Author:** Senior Systems Engineer & Lead Cloud Architect  
> **Project Directory:** `/mnt/data/Projects/wondersgirl`

---

## 1. Executive Verdict on User-Recommended Stack

The user proposed the following foundational stack:
- **Next.js**
- **TypeScript**
- **MySQL**
- **Redis**

### Senior System Engineer Evaluation & Scorecard

| Component | Verdict | Senior Engineering Analysis & Hostinger Cloud Feasibility | Recommendation |
| :--- | :---: | :--- | :--- |
| **Next.js (App Router)** | **APPROVED**<br>*(Grade: A+)* | **Essential for modern D2C commerce.** Provides Incremental Static Regeneration (ISR) for sub-second catalog delivery, Server Components for SEO, and Server Actions for type-safe form/cart mutations. Eliminates the need for a separate backend microservice for core e-commerce.<br>*(Hostinger Nuance: Must compile with `output: 'standalone'` to operate within Hostinger Cloud RAM budgets).* | **App Router (v15+)** with Server Actions, `next/image` WebP optimization, and standalone server output. |
| **TypeScript** | **APPROVED**<br>*(Grade: A+)* | **Non-negotiable for commercial integrity.** E-commerce involves monetary calculations, variant matrices (Color × Size × Stock), and shipping logic. TypeScript combined with Zod schema validation prevents critical runtime bugs (e.g., NaN pricing, null pointer variants, corrupted cart payloads). | **TypeScript 5.x** with strict mode (`strict: true`) and zero `any` policy. |
| **MySQL (MariaDB)** | **APPROVED**<br>*(Grade: A)* | **The pragmatic, high-performance champion for Hostinger Cloud.** While PostgreSQL is trendy, Hostinger Cloud hosting natively bundles optimized MySQL/MariaDB instances with local unix socket connections (`0ms` network latency), automated daily backups, and phpMyAdmin access at zero additional monthly cost. MySQL 8+ fully supports native JSON columns, ACID transactions, and row-level locks needed for inventory concurrency. | **MySQL 8.0 / MariaDB 10.11+** managed on Hostinger Cloud, paired with **Drizzle ORM** for lightweight query execution. |
| **Redis** | **APPROVED**<br>*(Grade: A)* | **Critical for sub-5ms cart reads, rate limiting, and flash drop concurrency.** Caches guest and user cart states without thrashing the MySQL disk on every click. Enables atomic stock reservation (`DECRBY`) during limited product drops to prevent overselling. Acts as the multi-instance Next.js ISR cache handler via `@neshca/cache-handler`. | **Hostinger Cloud Native Redis / Upstash Redis** for cache and session management. |

---

## 2. Complete Technology Stack Matrix

```mermaid
flowchart TD
    subgraph Client Layer
        Browser["Mobile & Desktop Browsers<br/>(Light/Dark Botanical Theme)"]
    end

    subgraph Edge & CDN
        CF["Cloudflare Edge Network<br/>(DNS, SSL, WAF, Bot Management)"]
        R2["Cloudflare R2 Storage<br/>(Media CDN: Zero Egress Fees)"]
    end

    subgraph Hostinger Cloud Layer
        LS["LiteSpeed / Nginx Reverse Proxy<br/>(HTTP/3, Brotli, Gzip)"]
        PM2["PM2 Process Supervisor<br/>(Clustered Node Runtime)"]
        NextJS["Next.js 15 Standalone Server<br/>(SSR, ISR, Server Actions)"]
        
        subgraph Local Services
            MySQL[("MySQL 8.0 / MariaDB<br/>(Localhost Socket, ACID)")]
            Redis[("Redis In-Memory Cache<br/>(Cart State, Rate Limiting)")]
        end
    end

    subgraph External APIs
        Stripe["Stripe Payments<br/>(Global USD/EUR/Cards/Apple Pay)"]
        Razorpay["Razorpay Gateway<br/>(Domestic India: UPI, NetBanking)"]
        Resend["Resend / React Email<br/>(Transactional Order Notifications)"]
    end

    Browser <--> CF
    CF <--> LS
    LS <--> NextJS
    NextJS <--> MySQL
    NextJS <--> Redis
    NextJS <--> R2
    NextJS <--> Stripe
    NextJS <--> Razorpay
    NextJS <--> Resend
```

---

## 3. Detailed Component Breakdown & Configuration

### 3.1. Frontend & Application Framework
- **Framework:** Next.js 15+ (React 19, App Router architecture).
- **Styling Engine:** Tailwind CSS v4 or Vanilla CSS Modules matching the **Design 3 (Botanical Sanctuary)** token architecture defined in `Design.md`.
- **UI & Icons:** Lucide React (featherweight tree-shakable SVG icons).
- **State Management:**
  - Server State: React Server Components & Server Actions with Next.js Cache tags (`revalidateTag`).
  - Client UI State: Zustand (lightweight 1KB store for Cart Drawer, Quick View modal, and Theme switcher).
- **Form & Schema Validation:** React Hook Form + **Zod** schemas.

### 3.2. Database & Data Access Layer
- **Database Engine:** MySQL 8.0 / MariaDB on Hostinger Cloud.
- **ORM / Query Builder:** **Drizzle ORM** (Recommended) or **Prisma ORM**.
  - *Why Drizzle over Prisma for Hostinger Cloud:* Drizzle generates zero-overhead, lightweight SQL queries with a tiny memory footprint (<10MB RAM vs Prisma's 80MB+ Rust query engine). On CloudLinux/Hostinger containers with memory limits, Drizzle maximizes throughput and prevents Out-Of-Memory (OOM) crashes.
- **Migrations:** Drizzle Kit (`drizzle-kit generate` & `drizzle-kit migrate`).

### 3.3. Caching & Session Storage
- **In-Memory Store:** Redis 7.x.
- **Client Library:** `ioredis` with automatic reconnect and connection pooling.
- **Next.js ISR Caching:** `@neshca/cache-handler` configured to store pre-rendered HTML/JSON pages directly in Redis, allowing instant invalidation across server restarts.

### 3.4. Object Storage & Media Delivery
- **Provider:** **Cloudflare R2** (S3-compatible API).
- **Why R2 over Hostinger Local Disk:**
  - Zero egress bandwidth fees regardless of visual traffic volume.
  - Keeps Hostinger Cloud disk purely for code, MySQL, and logs (prevents disk bloat).
  - High-res luxury apparel photography is served via custom CDN domain (`cdn.wondersgirl.com`) with automated Cloudflare Polish WebP compression and global edge caching.

### 3.5. Payment Gateways (Dual Currency Support)
- **International / Global (USD, EUR, GBP):** **Stripe Payment Element**.
  - Supports Credit/Debit Cards, Apple Pay, Google Pay, Klarna, and Afterpay installments.
  - Zero PCI liability (hosted tokenized iframe elements).
- **Domestic India (INR):** **Razorpay Standard Integration**.
  - Supports UPI Intent / QR (PhonePe, Google Pay, Paytm), RuPay debit cards, and NetBanking.
  - Automatic currency conversion display on storefront.

### 3.6. Authentication & User Identity
- **Framework:** **Auth.js (NextAuth v5)**.
- **Strategies:**
  - Passwordless Magic Link via Email (low friction, zero password breaches).
  - Social OAuth: Google Sign-In & Apple Sign-In.
  - Session strategy: Database sessions stored in MySQL with Redis session cache.

### 3.7. Transactional Communications
- **Email Service:** **Resend API** (with fallback to Hostinger SMTP).
- **Template Engine:** **React Email** (type-safe, responsive JSX email templates for Order Confirmation, Shipping Tracking, and Abandoned Cart alerts).

---

## 4. Hostinger Cloud Optimization & Deployment Config

### 4.1. Next.js Standalone Configuration (`next.config.js`)
To ensure optimal performance and minimal memory footprint on Hostinger Cloud:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // Mandatory for Hostinger Cloud / PM2 execution
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.wondersgirl.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
  },
};

module.exports = nextConfig;
```

### 4.2. Process Supervision via PM2 (`ecosystem.config.js`)
When running Next.js standalone on Hostinger Cloud VPS or Cloud Hosting:

```javascript
module.exports = {
  apps: [
    {
      name: 'wondersgirl-storefront',
      script: '.next/standalone/server.js',
      instances: 'max', // Multi-core cluster mode
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0',
      },
      max_memory_restart: '800M',
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      merge_logs: true,
      time: true,
    },
  ],
};
```

---

## 5. Security Hardening on Hostinger Cloud

1. **Isolation from Legacy Compromised Environments:**
   - The site must be provisioned under a clean, dedicated Linux user/container on Hostinger (e.g. `u562399226` or dedicated VPS instance), completely separated from `u189786372`.
2. **Reverse Proxy Hardening (LiteSpeed / Nginx):**
   - Deny direct access to hidden files (`.env`, `.git`).
   - Block common PHP bot scanning patterns (`/wp-admin`, `/xmlrpc.php`, `eval-stdin.php`).
3. **Database Security:**
   - MySQL binds strictly to `127.0.0.1:3306` (zero external network exposure).
   - Dedicated database user with restricted `SELECT`, `INSERT`, `UPDATE`, `DELETE` grants.
4. **Environment Secret Hygiene:**
   - Secrets (`DATABASE_URL`, `STRIPE_SECRET_KEY`, `AUTH_SECRET`) stored exclusively in `.env.production` with `600` permissions.
