/**
 * Comprehensive Automated Functional Testing Suite for Wonders Girl
 * Runs through every user journey, API route, role privilege, and business logic flow.
 * Run with: npx tsx scripts/comprehensive-functional-test.ts
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

interface TestResult {
  category: string;
  name: string;
  passed: boolean;
  error?: string;
  durationMs: number;
}

const results: TestResult[] = [];

async function test(category: string, name: string, fn: () => Promise<void>) {
  const start = Date.now();
  try {
    await fn();
    results.push({ category, name, passed: true, durationMs: Date.now() - start });
    console.log(`  ✓ [PASS] [${category}] ${name}`);
  } catch (err: any) {
    const errorMsg = err?.message || String(err);
    results.push({ category, name, passed: false, error: errorMsg, durationMs: Date.now() - start });
    console.error(`  ✗ [FAIL] [${category}] ${name}: ${errorMsg}\n`, err?.stack);
  }
}

function expect(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

// Cookie jar for stateful testing across sessions
let ipCounter = 10;
class TestSession {
  private cookies: Map<string, string> = new Map();
  public clientIp: string;

  constructor() {
    this.clientIp = `203.0.113.${ipCounter++}`;
  }

  setCookieFromHeader(setCookieHeader: string | null) {
    if (!setCookieHeader) return;
    const parts = setCookieHeader.split(/,(?=\s*[a-zA-Z0-9_-]+=)/);
    for (const part of parts) {
      const match = part.match(/^\s*([^=;]+)=([^;]*)/);
      if (match) {
        this.cookies.set(match[1].trim(), match[2].trim());
      }
    }
  }

  getCookieHeader(): string {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  clear() {
    this.cookies.clear();
  }

  async fetch(urlPath: string, options: RequestInit = {}): Promise<Response> {
    const url = urlPath.startsWith('http') ? urlPath : `${BASE_URL}${urlPath}`;
    const headers = new Headers(options.headers || {});
    const cookieHeader = this.getCookieHeader();
    if (cookieHeader) {
      headers.set('Cookie', cookieHeader);
    }
    if (!headers.has('x-forwarded-for')) {
      headers.set('x-forwarded-for', this.clientIp);
    }
    const res = await globalThis.fetch(url, { ...options, headers });
    const sc = res.headers.get('set-cookie');
    if (sc) {
      this.setCookieFromHeader(sc);
    }
    return res;
  }
}

async function runAllTests() {
  console.log('\n===============================================================');
  console.log(`  STARTING COMPREHENSIVE FUNCTIONAL TESTING SUITE`);
  console.log(`  Target: ${BASE_URL}`);
  console.log('===============================================================\n');

  // ===================================================================
  // 1. PUBLIC STOREFRONT & CATALOG PAGES
  // ===================================================================
  console.log('--- 1. Storefront & Catalog Pages ---');

  await test('Storefront', 'Homepage loads with HTTP 200 and formatted INR prices', async () => {
    const res = await fetch(`${BASE_URL}/`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const html = await res.text();
    expect(html.includes('Wonders Girl') || html.includes('WONDERS GIRL'), 'Page missing brand title');
    // Check that prices rendered in HTML do not use USD signs ($29.99, $34, etc.)
    const visibleDollarMatch = html.match(/>\s*\$\d+/);
    expect(!visibleDollarMatch, 'Storefront must render prices in INR (₹), not USD ($)');
  });

  await test('Storefront', 'Collections Index loads with HTTP 200', async () => {
    const res = await fetch(`${BASE_URL}/collections`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Silk Collection Category page loads', async () => {
    const res = await fetch(`${BASE_URL}/collections/silk`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const html = await res.text();
    expect(html.includes('Pure Silk') || html.includes('Silk'), 'Missing silk collection title');
  });

  await test('Storefront', 'Product Details Page (PDP) loads for silk robe with INR pricing', async () => {
    const res = await fetch(`${BASE_URL}/products/riviera-peace-silk-robe`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const html = await res.text();
    expect(html.includes('Riviera Pure Silk Robe'), 'Missing product title');
    expect(html.includes('₹3,499') || html.includes('3,499'), 'Missing formatted INR price');
  });

  await test('Storefront', 'Wishlist page loads for guest', async () => {
    const res = await fetch(`${BASE_URL}/wishlist`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Lookbook page loads with hotspots', async () => {
    const res = await fetch(`${BASE_URL}/lookbook`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Our Story page loads', async () => {
    const res = await fetch(`${BASE_URL}/story`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Privacy Policy page loads (/privacy)', async () => {
    const res = await fetch(`${BASE_URL}/privacy`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Terms of Service page loads (/terms)', async () => {
    const res = await fetch(`${BASE_URL}/terms`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Order Tracking page loads (/track)', async () => {
    const res = await fetch(`${BASE_URL}/track`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Storefront', 'Product Search API finds matching products (/api/products/search?q=silk)', async () => {
    const res = await fetch(`${BASE_URL}/api/products/search?q=silk`);
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Search should succeed');
    expect(Array.isArray(data.products) && data.products.length > 0, 'Search should return results for "silk"');
  });

  // ===================================================================
  // 2. CHECKOUT & INVENTORY RESERVATION ENGINE
  // ===================================================================
  console.log('\n--- 2. Checkout & Inventory Engine ---');

  const checkoutSession = new TestSession();

  await test('Checkout', 'Coupon validation succeeds for WELCOME10', async () => {
    const res = await checkoutSession.fetch('/api/checkout/validate-coupon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'WELCOME10', subtotalCents: 349900 }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.valid === true, 'Coupon WELCOME10 should be valid');
    expect(data.coupon.discountPercent === 10, 'WELCOME10 should give 10% discount');
  });

  await test('Checkout', 'Coupon validation rejects non-existent coupon', async () => {
    const res = await checkoutSession.fetch('/api/checkout/validate-coupon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'FAKECOUPON99', subtotalCents: 349900 }),
    });
    const data = await res.json();
    expect(data.valid === false, 'Fake coupon should be invalid');
  });

  await test('Checkout', 'Coupon validation enforces minimum spend rule for FESTIVE15', async () => {
    const res = await checkoutSession.fetch('/api/checkout/validate-coupon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'FESTIVE15', subtotalCents: 50000 }), // only ₹500, needs ₹2,500
    });
    const data = await res.json();
    expect(data.valid === false, 'FESTIVE15 should be invalid below ₹2,500 threshold');
    expect(data.error.includes('Minimum order'), 'Error should specify minimum order');
  });

  let validReservationId = '';
  await test('Checkout', 'Inventory reservation succeeds for valid in-stock product', async () => {
    const res = await checkoutSession.fetch('/api/checkout/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [
          { variantId: 'wg-var-01-s-sage', variantSku: 'WG-RIV-SAGE-S', quantity: 1 }
        ]
      }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Reservation should succeed');
    expect(Boolean(data.reservationId), 'Should return reservationId');
    validReservationId = data.reservationId;
  });

  await test('Checkout', 'Inventory reservation rejects excessive quantity request (>10 units)', async () => {
    const res = await checkoutSession.fetch('/api/checkout/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [
          { variantId: 'wg-var-01-s-sage', variantSku: 'WG-RIV-SAGE-S', quantity: 99999 }
        ]
      }),
    });
    const data = await res.json();
    expect(data.success === false, 'Reservation must fail when requested qty exceeds allowed maximum');
  });

  await test('Checkout', 'Payment Intent creation generates Razorpay intent', async () => {
    const res = await checkoutSession.fetch('/api/checkout/create-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gateway: 'razorpay',
        totals: {
          subtotalCents: 349900,
          discountCents: 0,
          shippingCents: 0,
          taxCents: 0,
          totalCents: 349900,
        }
      }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Intent creation should succeed');
    expect(Boolean(data.razorpayOrderId), 'Should return razorpayOrderId');
  });

  await test('Checkout', 'Payment Intent creation generates Cash on Delivery (COD) intent', async () => {
    const res = await checkoutSession.fetch('/api/checkout/create-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gateway: 'cod',
        totals: {
          subtotalCents: 349900,
          discountCents: 0,
          shippingCents: 0,
          taxCents: 0,
          totalCents: 349900,
        }
      }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'COD intent should succeed');
    expect(data.gateway === 'cod', 'Should return gateway: cod');
  });

  let createdOrderNumber = '';
  await test('Checkout', 'Order Placement & Verification creates valid order and commits reservation', async () => {
    const orderPayload = {
      reservationId: validReservationId,
      gateway: 'razorpay',
      customer: {
        email: 'test.shopper@wondersgirl.com',
        firstName: 'Aanya',
        lastName: 'Verma',
        phone: '+91 98765 12345',
      },
      shippingAddress: {
        address: 'B-102, Green Glen Layout, Bellandur',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560103',
        country: 'India',
      },
      items: [
        {
          productId: 'wg-prod-01',
          variantId: 'wg-var-01-s-sage',
          variantSku: 'WG-RIV-SAGE-S',
          title: 'Riviera Pure Silk Robe',
          colorName: 'Sage Green',
          size: 'S',
          priceCents: 349900,
          quantity: 1,
        }
      ],
      couponCode: 'WELCOME10',
      shippingMethod: 'standard',
      totals: {
        subtotalCents: 349900,
        discountCents: 34990,
        shippingCents: 0,
        taxCents: 0,
        totalCents: 314910,
      }
    };

    const res = await checkoutSession.fetch('/api/checkout/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });

    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Order should be created successfully');
    expect(Boolean(data.orderNumber), 'Should return orderNumber');
    createdOrderNumber = data.orderNumber;
  });

  await test('Checkout', 'Order Placement rejects client-side price tampering', async () => {
    const tamperedPayload = {
      gateway: 'razorpay',
      customer: {
        email: 'hacker@example.com',
        firstName: 'Evil',
        lastName: 'Buyer',
      },
      shippingAddress: {
        address: '123 Fake Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400001',
        country: 'India',
      },
      items: [
        {
          productId: 'wg-prod-01',
          variantId: 'wg-var-01-s-sage',
          variantSku: 'WG-RIV-SAGE-S',
          title: 'Riviera Pure Silk Robe',
          colorName: 'Sage Green',
          size: 'S',
          priceCents: 349900,
          quantity: 1,
        }
      ],
      totals: {
        subtotalCents: 100, // Price tampering: claiming item costs ₹1 instead of ₹3,499
        discountCents: 0,
        shippingCents: 0,
        taxCents: 0,
        totalCents: 100,
      }
    };

    const res = await checkoutSession.fetch('/api/checkout/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tamperedPayload),
    });

    expect(res.status === 400, `Expected 400 Bad Request, got ${res.status}`);
    const data = await res.json();
    expect(data.success === false, 'Must reject tampered order');
  });

  await test('Checkout', 'Public Order Tracking API retrieves placed order (/api/orders/track)', async () => {
    expect(Boolean(createdOrderNumber), 'Must have placed an order first');
    const res = await checkoutSession.fetch('/api/orders/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber: createdOrderNumber }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Tracking should succeed');
    expect(data.order.orderNumber === createdOrderNumber, 'Order numbers should match');
  });

  // ===================================================================
  // 3. AUTHENTICATION & MULTI-ROLE SESSIONS
  // ===================================================================
  console.log('\n--- 3. Authentication & Role-Based Access Control ---');

  const customerSession = new TestSession();
  const artisanSession = new TestSession();
  const adminSession = new TestSession();

  await test('Auth', 'Unauthenticated user gets authenticated: false', async () => {
    const freshSession = new TestSession();
    const res = await freshSession.fetch('/api/auth/me');
    const data = await res.json();
    expect(data.authenticated === false, 'Guest should not be authenticated');
  });

  await test('Auth', 'Magic Link generation returns token or preview link', async () => {
    const res = await fetch(`${BASE_URL}/api/auth/magic-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'priya.sharma@gmail.com' }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Magic link request should succeed');
    expect(Boolean(data.previewUrl || data.token), 'Should provide previewUrl or token');
  });

  await test('Auth', 'Customer signs in via Google test authentication and gets role "patron"', async () => {
    const res = await customerSession.fetch(
      '/api/auth/google?email=customer.test@wondersgirl.com&name=Aanya%20Test',
      { redirect: 'manual' }
    );
    expect(res.status === 307 || res.status === 302, `Expected 307 redirect, got ${res.status}`);
    const meRes = await customerSession.fetch('/api/auth/me');
    const meData = await meRes.json();
    expect(meData.authenticated === true, 'Customer must be authenticated');
    expect(meData.user.role === 'patron', `Expected role patron, got ${meData.user.role}`);
  });

  await test('Auth', 'Artisan signs in via Google test authentication and gets role "artisan_vendor"', async () => {
    const res = await artisanSession.fetch(
      '/api/auth/google?email=artisan.elise@provencesilk.com&name=Elise%20Vendor',
      { redirect: 'manual' }
    );
    expect(res.status === 307 || res.status === 302, `Expected 307 redirect, got ${res.status}`);
    const meRes = await artisanSession.fetch('/api/auth/me');
    const meData = await meRes.json();
    expect(meData.authenticated === true, 'Artisan must be authenticated');
    expect(meData.user.role === 'artisan_vendor', `Expected role artisan_vendor, got ${meData.user.role}`);
  });

  await test('Auth', 'Super Admin signs in via Google test authentication and gets role "super_admin"', async () => {
    const res = await adminSession.fetch(
      '/api/auth/google?email=admin@wondersgirl.com&name=Super%20Admin',
      { redirect: 'manual' }
    );
    expect(res.status === 307 || res.status === 302, `Expected 307 redirect, got ${res.status}`);
    const meRes = await adminSession.fetch('/api/auth/me');
    const meData = await meRes.json();
    expect(meData.authenticated === true, 'Admin must be authenticated');
    expect(meData.user.role === 'super_admin', `Expected role super_admin, got ${meData.user.role}`);
  });

  // ===================================================================
  // 4. CUSTOMER ACCOUNT & ADDRESS MANAGEMENT
  // ===================================================================
  console.log('\n--- 4. Customer Account Features ---');

  await test('Customer Account', 'Customer retrieves order history', async () => {
    const res = await customerSession.fetch('/api/account/orders');
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Should succeed');
    expect(Array.isArray(data.orders), 'Should return orders array');
  });

  let createdAddressId = '';
  await test('Customer Account', 'Customer adds a new delivery address', async () => {
    const res = await customerSession.fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Aanya Test',
        phone: '+91 98765 11111',
        addressLine1: 'Flat 501, Prestige Palms, Whitefield',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560066',
        isDefault: true,
      }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Should add address');
    expect(Boolean(data.address?.id), 'Should return address ID');
    createdAddressId = data.address.id;
  });

  await test('Customer Account', 'Customer retrieves saved addresses', async () => {
    const res = await customerSession.fetch('/api/account/addresses');
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Should succeed');
    expect(data.addresses.some((a: any) => a.id === createdAddressId), 'Should contain newly added address');
  });

  await test('Customer Account', 'Customer deletes saved address', async () => {
    const res = await customerSession.fetch(`/api/account/addresses?id=${createdAddressId}`, {
      method: 'DELETE',
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Should delete address');
  });

  // ===================================================================
  // 5. ARTISAN / SELLER HUB OPERATIONS
  // ===================================================================
  console.log('\n--- 5. Artisan / Seller Hub Features ---');

  await test('Artisan Hub', 'Customer is blocked from Artisan APIs (403 Forbidden)', async () => {
    const res = await customerSession.fetch('/api/artisan/products');
    expect(res.status === 403, `Expected 403 Forbidden for patron, got ${res.status}`);
  });

  await test('Artisan Hub', 'Artisan fetches their own product catalog', async () => {
    const res = await artisanSession.fetch('/api/artisan/products');
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Should succeed');
    expect(Array.isArray(data.products), 'Should return products array');
  });

  let createdSellerProductId = '';
  await test('Artisan Hub', 'Artisan creates a new product for approval', async () => {
    const newProduct = {
      title: 'Handspun Khadi Cotton Tunic',
      categorySlug: 'silk',
      description: 'Breathable handwoven organic tunic dyed with pure indigo extract.',
      terroirOrigin: '100% Handwoven Khadi · Wardha, Maharashtra',
      fabricDetails: '100% Organic Handspun Cotton. Skin-friendly non-toxic natural dye.',
      careGuide: 'Gentle hand wash with mild soap.',
      badge: 'Artisan Special',
      variants: [
        {
          sku: `KHADI-BLU-M-${Date.now()}`,
          colorName: 'Indigo Blue',
          colorHex: '#1B365D',
          size: 'M',
          priceRupees: 1899,
          compareAtPriceRupees: 2299,
          quantityAvailable: 15,
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
        }
      ]
    };

    const res = await artisanSession.fetch('/api/artisan/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });

    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Product creation should succeed');
    expect(Boolean(data.product?.id), 'Should return product id');
    createdSellerProductId = data.product.id;
  });

  await test('Artisan Hub', 'Artisan fetches vendor orders & earnings', async () => {
    const [ordRes, earnRes] = await Promise.all([
      artisanSession.fetch('/api/artisan/orders'),
      artisanSession.fetch('/api/artisan/payouts'),
    ]);
    expect(ordRes.status === 200, 'Orders endpoint should return 200');
    expect(earnRes.status === 200, 'Payouts endpoint should return 200');
    const ordData = await ordRes.json();
    const earnData = await earnRes.json();
    expect(ordData.success === true, 'Orders should succeed');
    expect(earnData.success === true, 'Earnings should succeed');
  });

  await test('Artisan Hub', 'Artisan updates store profile & GSTIN', async () => {
    const res = await artisanSession.fetch('/api/artisan/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeName: 'Élise Pure Craft & Looms',
        gstin: '29ABCDE1234F1Z5',
        pickupAddress: '42, 100ft Road, Indiranagar, Bengaluru - 560038',
        payoutDetails: 'elise.crafts@okhdfcbank',
      }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Profile update should succeed');
    expect(data.profile.storeName === 'Élise Pure Craft & Looms', 'Store name should match');
  });

  // ===================================================================
  // 6. SUPER ADMIN MANAGEMENT OPERATIONS
  // ===================================================================
  console.log('\n--- 6. Super Admin Management Features ---');

  await test('Super Admin', 'Artisan is blocked from Admin endpoints (403 Forbidden)', async () => {
    const res = await artisanSession.fetch('/api/admin/orders');
    expect(res.status === 403, `Expected 403 for non-super-admin, got ${res.status}`);
  });

  await test('Super Admin', 'Admin fetches system orders & metrics', async () => {
    const res = await adminSession.fetch('/api/admin/orders');
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Should succeed');
    expect(Boolean(data.metrics), 'Should contain dashboard metrics');
  });

  await test('Super Admin', 'Admin reviews & approves artisan product', async () => {
    expect(Boolean(createdSellerProductId), 'Created seller product id required');
    const res = await adminSession.fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: createdSellerProductId,
        approvalStatus: 'approved',
        isPublished: true,
      }),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Approval should succeed');
    expect(data.product.approvalStatus === 'approved', 'Status should be approved');
  });

  await test('Super Admin', 'Admin fetches & manages vendors', async () => {
    const res = await adminSession.fetch('/api/admin/vendors');
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Vendors fetch should succeed');
    expect(Array.isArray(data.vendors), 'Should return vendors list');
  });

  await test('Super Admin', 'Admin creates a new promotional coupon', async () => {
    const newCoupon = {
      code: `SPECIAL${Math.floor(100 + Math.random() * 900)}`,
      discountPercent: 15,
      minOrderRupees: 1500,
      maxUses: 100,
    };
    const res = await adminSession.fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCoupon),
    });
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Coupon creation should succeed');
  });

  await test('Super Admin', 'Admin inspects security audit logs', async () => {
    const res = await adminSession.fetch('/api/admin/security-logs');
    expect(res.status === 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    expect(data.success === true, 'Security logs fetch should succeed');
    expect(Array.isArray(data.logs), 'Should return logs array');
  });

  // ===================================================================
  // SUMMARY
  // ===================================================================
  console.log('\n===============================================================');
  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.filter((r) => !r.passed).length;
  console.log(`  RESULTS: ${passedCount}/${results.length} PASSED (${failedCount} failed)`);
  console.log('===============================================================\n');

  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

runAllTests().catch((e) => {
  console.error('Fatal test error:', e);
  process.exit(1);
});
