import {
  mysqlTable,
  varchar,
  text,
  int,
  boolean,
  timestamp,
  index,
} from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

// 1. Categories
export const categories = mysqlTable(
  'categories',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    name: varchar('name', { length: 150 }).notNull(),
    description: text('description'),
    imageUrl: text('image_url'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_cat_slug').on(table.slug)]
);

// 2. Products
export const products = mysqlTable(
  'products',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    slug: varchar('slug', { length: 191 }).notNull().unique(),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description').notNull(),
    categoryId: varchar('category_id', { length: 36 })
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
    vendorId: varchar('vendor_id', { length: 36 }).references(() => users.id, { onDelete: 'set null' }),
    terroirOrigin: varchar('terroir_origin', { length: 150 }), // e.g. "Wild Forest Silk · Provence"
    fabricDetails: text('fabric_details').notNull(), // GOTS Organic specs, weave details
    modelMeasurements: text('model_measurements'), // e.g. "Model is 5'9\" wearing size S"
    careGuide: text('care_guide'),
    isPublished: boolean('is_published').default(false).notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index('idx_prod_slug').on(table.slug),
    index('idx_prod_category').on(table.categoryId),
  ]
);

// 3. Variants (Color x Size matrix & pricing)
export const variants = mysqlTable(
  'variants',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    productId: varchar('product_id', { length: 36 })
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    sku: varchar('sku', { length: 100 }).notNull().unique(),
    colorName: varchar('color_name', { length: 100 }).notNull(),
    colorHex: varchar('color_hex', { length: 7 }).notNull(), // e.g. "#4E604A"
    size: varchar('size', { length: 20 }).notNull(), // "XS", "S", "M", "L", "XL", "OS"
    priceCents: int('price_cents', { unsigned: true }).notNull(), // 24800 = $248.00
    compareAtPriceCents: int('compare_at_price_cents', { unsigned: true }),
    costCents: int('cost_cents', { unsigned: true }),
    weightGrams: int('weight_grams', { unsigned: true }).default(250),
    imageUrl: text('image_url'),
    secondaryImageUrl: text('secondary_image_url'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_var_product').on(table.productId),
    index('idx_var_sku').on(table.sku),
  ]
);

// 4. Inventory (Real-Time Stock Concurrency)
export const inventory = mysqlTable('inventory', {
  variantId: varchar('variant_id', { length: 36 })
    .primaryKey()
    .references(() => variants.id, { onDelete: 'cascade' }),
  quantityAvailable: int('quantity_available').default(0).notNull(),
  quantityReserved: int('quantity_reserved').default(0).notNull(),
  lowStockThreshold: int('low_stock_threshold').default(3).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// 5. Users
export const users = mysqlTable(
  'users',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    email: varchar('email', { length: 191 }).notNull().unique(),
    name: varchar('name', { length: 150 }),
    role: varchar('role', { length: 50 }).default('patron').notNull(), // 'super_admin' | 'artisan_vendor' | 'patron' | 'guest'
    loyaltyTier: varchar('loyalty_tier', { length: 50 }).default('Silver Sage').notNull(),
    loyaltyPoints: int('loyalty_points', { unsigned: true }).default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_user_email').on(table.email)]
);

// 6. Orders
export const orders = mysqlTable(
  'orders',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    orderNumber: varchar('order_number', { length: 50 }).notNull().unique(), // "WG-2026-10492"
    userId: varchar('user_id', { length: 36 }).references(() => users.id, { onDelete: 'set null' }),
    customerEmail: varchar('customer_email', { length: 191 }).notNull(),
    customerName: varchar('customer_name', { length: 150 }).notNull(),
    shippingAddressJson: text('shipping_address_json').notNull(),
    subtotalCents: int('subtotal_cents', { unsigned: true }).notNull(),
    shippingCents: int('shipping_cents', { unsigned: true }).notNull(),
    taxCents: int('tax_cents', { unsigned: true }).notNull(),
    totalCents: int('total_cents', { unsigned: true }).notNull(),
    status: varchar('status', { length: 50 }).default('pending').notNull(), // pending, paid, fulfilled, cancelled
    paymentIntentId: varchar('payment_intent_id', { length: 191 }),
    paymentGateway: varchar('payment_gateway', { length: 50 }).default('stripe').notNull(), // stripe, razorpay
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index('idx_order_number').on(table.orderNumber),
    index('idx_order_user').on(table.userId),
  ]
);

// 7. Order Items
export const orderItems = mysqlTable(
  'order_items',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    orderId: varchar('order_id', { length: 36 })
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    variantId: varchar('variant_id', { length: 36 })
      .notNull()
      .references(() => variants.id),
    title: varchar('title', { length: 255 }).notNull(),
    sku: varchar('sku', { length: 100 }).notNull(),
    size: varchar('size', { length: 20 }).notNull(),
    colorName: varchar('color_name', { length: 100 }).notNull(),
    unitPriceCents: int('unit_price_cents', { unsigned: true }).notNull(),
    quantity: int('quantity', { unsigned: true }).notNull(),
    totalPriceCents: int('total_price_cents', { unsigned: true }).notNull(),
  },
  (table) => [index('idx_item_order').on(table.orderId)]
);

// 8. Carts
export const carts = mysqlTable('carts', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: varchar('user_id', { length: 36 }).references(() => users.id, { onDelete: 'cascade' }),
  anonymousToken: varchar('anonymous_token', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

// 9. Cart Items
export const cartItems = mysqlTable(
  'cart_items',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    cartId: varchar('cart_id', { length: 36 })
      .notNull()
      .references(() => carts.id, { onDelete: 'cascade' }),
    variantId: varchar('variant_id', { length: 36 })
      .notNull()
      .references(() => variants.id, { onDelete: 'cascade' }),
    quantity: int('quantity', { unsigned: true }).default(1).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_cart_item_cart').on(table.cartId)]
);

// 10. Security Audit Logs (Defense-in-depth against legacy lateral intrusion & WCFM privilege escalation)
export const securityAuditLogs = mysqlTable(
  'security_audit_logs',
  {
    id: varchar('id', { length: 36 }).primaryKey(),
    actorEmail: varchar('actor_email', { length: 191 }).notNull(),
    actorRole: varchar('actor_role', { length: 50 }).notNull(),
    action: varchar('action', { length: 100 }).notNull(), // e.g. "AUTH_LOGIN", "HARVEST_STOCK_UPDATE", "PRICE_UPDATE_BLOCKED", "RBAC_PROBE_DENIED"
    details: text('details'),
    ipAddress: varchar('ip_address', { length: 64 }),
    status: varchar('status', { length: 20 }).default('success').notNull(), // "success" | "blocked" | "flagged"
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_audit_actor').on(table.actorEmail),
    index('idx_audit_action').on(table.action),
  ]
);

// Relations Definitions
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  assignedProducts: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  vendor: one(users, {
    fields: [products.vendorId],
    references: [users.id],
  }),
  variants: many(variants),
}));

export const variantsRelations = relations(variants, ({ one }) => ({
  product: one(products, {
    fields: [variants.productId],
    references: [products.id],
  }),
  inventory: one(inventory, {
    fields: [variants.id],
    references: [inventory.variantId],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  variant: one(variants, {
    fields: [inventory.variantId],
    references: [variants.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  variant: one(variants, {
    fields: [orderItems.variantId],
    references: [variants.id],
  }),
}));
