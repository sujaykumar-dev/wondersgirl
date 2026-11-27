# Wonders Girl — System Architecture & Data Engineering Specification

> **Document Version:** 1.0.0  
> **Status:** Production Architecture Blueprint  
> **Target Environment:** Hostinger Cloud (Linux KVM / Cloud Startup Node Architecture)  
> **Confirmed Design:** Design 3 (Botanical Sanctuary)  
> **Project Directory:** `/mnt/data/Projects/wondersgirl`

---

## 1. High-Level Architecture Overview

The **Wonders Girl** e-commerce platform is architected as a modern, unified headless system built with **Next.js (App Router)**, **TypeScript**, **MySQL (MariaDB)**, and **Redis**. 

The architecture eliminates the fragile microservice overhead of managing separate frontend and backend servers for early-to-mid stage D2C retail, while providing enterprise-grade performance, atomic inventory locks, and edge-cached static delivery.

```mermaid
sequenceDiagram
    autonumber
    actor User as Customer (Browser)
    participant CF as Cloudflare (Edge CDN / WAF)
    participant App as Next.js Server (Hostinger Cloud)
    participant Redis as Redis Cache
    participant DB as MySQL Database
    participant Stripe as Stripe / Razorpay

    User->>CF: 1. Request Product Detail (/products/riviera-silk)
    CF->>App: 2. Cache Miss / ISR Request
    App->>Redis: 3. Check Cached Product Payload
    alt Cache Hit
        Redis-->>App: Return cached JSON
    else Cache Miss
        App->>DB: Query Product + Active Variants + Inventory
        DB-->>App: Return Record
        App->>Redis: Set Cache (TTL: 1 hour)
    end
    App-->>CF: Pre-rendered HTML + RSC Payload
    CF-->>User: 200 OK (Rendered Botanical PDP)

    User->>App: 4. Server Action: Add to Bag (Variant M, Qty 1)
    App->>Redis: 5. Update Cart Hash in Redis (Sub-5ms)
    Redis-->>App: Updated Cart State
    App-->>User: Slide-Over Cart Drawer updated

    User->>App: 6. Initiate Checkout
    App->>Redis: 7. Atomic Lock: Decrement Available Stock
    App->>Stripe: 8. Create PaymentIntent ($248.00)
    Stripe-->>App: Client Secret
    App-->>User: Mount Stripe Elements / Razorpay Form

    User->>Stripe: 9. Submit Payment
    Stripe->>App: 10. Webhook: payment_intent.succeeded
    App->>DB: 11. Transaction: Commit Order + Decrement DB Stock
    App->>Redis: 12. Invalidate Product Cache Tag ('product-stock')
    App-->>User: Redirect to Order Confirmation Page
```

---

## 2. Database Schema Design (MySQL / MariaDB)

The relational schema is normalized for high transactional throughput, zero data anomaly, and strict foreign-key integrity. Below is the relational schema specified in **Drizzle ORM** (and compatible with Prisma).

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ REVIEWS : writes
    USERS ||--o{ WISHLISTS : saves
    PRODUCTS ||--|{ VARIANTS : has
    PRODUCTS ||--o{ PRODUCT_IMAGES : contains
    PRODUCTS ||--o{ REVIEWS : receives
    VARIANTS ||--o{ INVENTORY : tracks
    VARIANTS ||--o{ ORDER_ITEMS : included_in
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--|| PAYMENTS : settled_by
    CARTS ||--o{ CART_ITEMS : holds
    VARIANTS ||--o{ CART_ITEMS : references
```

### 2.1. Core Tables Breakdown

#### 1. `products`
Stores top-level product records and SEO metadata.
```sql
CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    slug VARCHAR(191) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category_id VARCHAR(36) NOT NULL,
    terroir_origin VARCHAR(100) NULL, -- e.g. "Provence", "Highlands"
    fabric_details TEXT NOT NULL,
    model_measurements TEXT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_slug (slug),
    INDEX idx_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 2. `variants` (SKU & Pricing Matrix)
Handles individual combinations of Size, Color, and Pricing.
```sql
CREATE TABLE variants (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,
    color_name VARCHAR(100) NOT NULL,
    color_hex VARCHAR(7) NOT NULL,
    size VARCHAR(20) NOT NULL, -- XS, S, M, L, XL, OS
    price_cents INT UNSIGNED NOT NULL, -- e.g. 24800 = $248.00
    compare_at_price_cents INT UNSIGNED NULL, -- strikethrough price
    cost_cents INT UNSIGNED NULL,
    weight_grams INT UNSIGNED DEFAULT 250,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_sku (product_id, sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 3. `inventory` (Real-Time Concurrency Management)
```sql
CREATE TABLE inventory (
    variant_id VARCHAR(36) PRIMARY KEY,
    quantity_available INT NOT NULL DEFAULT 0,
    quantity_reserved INT NOT NULL DEFAULT 0, -- In pending checkout sessions
    low_stock_threshold INT NOT NULL DEFAULT 3,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (variant_id) REFERENCES variants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### 4. `orders` & `order_items`
```sql
CREATE TABLE orders (
    id VARCHAR(36) PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE, -- e.g. "WG-2026-10492"
    user_id VARCHAR(36) NULL, -- Null for guest checkout
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(50) NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    subtotal_cents INT UNSIGNED NOT NULL,
    tax_cents INT UNSIGNED NOT NULL DEFAULT 0,
    shipping_cents INT UNSIGNED NOT NULL DEFAULT 0,
    total_cents INT UNSIGNED NOT NULL,
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    fulfillment_status ENUM('unfulfilled', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'unfulfilled',
    shipping_address_json JSON NOT NULL,
    billing_address_json JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_order_number (order_number),
    INDEX idx_email (customer_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE order_items (
    id VARCHAR(36) PRIMARY KEY,
    order_id VARCHAR(36) NOT NULL,
    variant_id VARCHAR(36) NOT NULL,
    product_title VARCHAR(255) NOT NULL,
    variant_name VARCHAR(100) NOT NULL,
    unit_price_cents INT UNSIGNED NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    total_price_cents INT UNSIGNED NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES variants(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 3. Inventory Concurrency & Race Condition Prevention

In limited-batch capsule drops (e.g. 50 silk dresses), multiple shoppers may click "Checkout" at the exact same second.

### The Two-Tier Reservation Architecture:
1. **Tier 1: Atomic Redis Reservation (checkout start)**:
   - When a user enters checkout, Redis runs an atomic Lua script:
     ```lua
     local stock = redis.call('get', KEYS[1])
     if tonumber(stock) >= tonumber(ARGV[1]) then
         redis.call('decrby', KEYS[1], ARGV[1])
         return 1 -- Success
     else
         return 0 -- Sold out
     end
     ```
   - A 15-minute lock TTL is placed on the reservation.
2. **Tier 2: Relational DB Finalization (Stripe Webhook)**:
   - When the Stripe `payment_intent.succeeded` webhook fires, a strict MySQL transaction runs:
     ```sql
     START TRANSACTION;
     UPDATE inventory 
     SET quantity_available = quantity_available - :qty,
         quantity_reserved = quantity_reserved - :qty
     WHERE variant_id = :variant_id AND quantity_available >= :qty;
     
     INSERT INTO orders (...);
     INSERT INTO order_items (...);
     COMMIT;
     ```
   - If payment fails or session expires, a background reconciliation worker returns the stock to available in Redis.

---

## 4. Caching & Edge Invalidation Strategy

Next.js App Router relies on **Incremental Static Regeneration (ISR)** to achieve ultra-fast page delivery.

1. **Tag-Based Invalidation (`revalidateTag`)**:
   - Product Catalog: Cached with tag `'catalog'`
   - Individual Product: Cached with tag `'product-[slug]'`
   - Inventory Counter: Evaluated dynamically or revalidated instantly when an order is paid.
2. **Redis Shared ISR Handler (`@neshca/cache-handler`)**:
   - Instead of storing static HTML on local disk (which gets wiped on server restarts or PM2 reloads), the ISR cache is persisted in Redis.
   - When an administrator modifies a product description or price, the server action calls `revalidateTag('product-riviera-silk')`, invalidating the cache instantly across all users worldwide.

---

## 5. Network Security & Hostinger Cloud Infrastructure

1. **Edge Protection (Cloudflare)**:
   - DNS proxied through Cloudflare with Managed Challenge bot protection.
   - WAF rules blocking known vulnerability scanners (`wp-login.php`, `wcfm`, `.git`, `.env`).
   - Automated TLS 1.3 encryption with modern cipher suites.
2. **Reverse Proxy (LiteSpeed / Nginx on Hostinger)**:
   - Handles SSL termination and forwards traffic locally to `http://127.0.0.1:3000`.
   - Compression enabled: Gzip and Brotli for text/css/js payloads.
   - HTTP/3 (QUIC) enabled for zero-RTT mobile connections.
3. **Application Layer (Node.js / PM2)**:
   - Runs in cluster mode with 2 to 4 workers depending on Hostinger Cloud CPU allocation.
   - Graceful zero-downtime reloads using `pm2 reload ecosystem.config.js`.
