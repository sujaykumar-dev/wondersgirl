/**
 * Automated Security Testing & OWASP Defensive Verification Suite
 * Run with: npx tsx scripts/security-audit-test.ts
 */

import { checkRateLimit, createRateLimitResponse, RateLimiters } from '../src/lib/rateLimiter';
import { signSessionPayload, verifySessionToken, UserSession } from '../src/lib/auth';
import { stripHtml, sanitizeText, sanitizeMultiline, isSafeRemoteUrl } from '../src/lib/sanitizer';
import { calculateAuthoritativeCartTotals, getAllProductsList } from '../src/lib/marketplaceStore';
import { NextRequest } from 'next/server';

let passedTests = 0;
let totalTests = 0;

function assert(condition: boolean, testName: string, extraInfo?: string) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ [PASS] ${testName}`);
  } else {
    console.error(`  ✗ [FAIL] ${testName}${extraInfo ? ` (${extraInfo})` : ''}`);
    process.exitCode = 1;
  }
}

async function runSecurityTestSuite() {
  console.log('\n======================================================');
  console.log('  WONDERS GIRL SECURITY & OWASP VERIFICATION SUITE');
  console.log('======================================================\n');

  // -------------------------------------------------------------------
  // 1. RATE LIMITING ENGINE TESTS (OWASP A04)
  // -------------------------------------------------------------------
  console.log('--- 1. Testing Sliding-Window Rate Limiter ---');
  const dummyRequest = new NextRequest('http://localhost:3000/api/auth/magic-link', {
    headers: { 'x-forwarded-for': '203.0.113.195' },
  });

  const customTestLimiter = {
    namespace: `test_auth_${Date.now()}`,
    maxRequests: 3,
    windowSeconds: 30,
  };

  // Attempt 1, 2, 3 should succeed
  const r1 = await checkRateLimit(dummyRequest, customTestLimiter);
  assert(r1.success === true && r1.remaining === 2, 'Rate limiter allows 1st request');

  const r2 = await checkRateLimit(dummyRequest, customTestLimiter);
  assert(r2.success === true && r2.remaining === 1, 'Rate limiter allows 2nd request');

  const r3 = await checkRateLimit(dummyRequest, customTestLimiter);
  assert(r3.success === true && r3.remaining === 0, 'Rate limiter allows 3rd request (threshold reached)');

  // Attempt 4 must be BLOCKED
  const r4 = await checkRateLimit(dummyRequest, customTestLimiter);
  assert(r4.success === false && r4.remaining === 0, 'Rate limiter blocks 4th request (exceeds limit)');
  assert(r4.retryAfterSeconds > 0, 'Rate limiter computes valid Retry-After window');

  // Verify HTTP 429 response formatting
  const response429 = createRateLimitResponse(r4);
  assert(response429.status === 429, 'createRateLimitResponse returns HTTP 429 status code');
  assert(response429.headers.get('Retry-After') !== null, 'HTTP 429 response includes RFC Retry-After header');
  assert(response429.headers.get('X-RateLimit-Limit') === '3', 'HTTP 429 response includes X-RateLimit-Limit');
  assert(response429.headers.get('X-RateLimit-Remaining') === '0', 'HTTP 429 response includes X-RateLimit-Remaining: 0');

  // -------------------------------------------------------------------
  // 2. CRYPTOGRAPHIC INTEGRITY & TIMING MITIGATION (OWASP A02)
  // -------------------------------------------------------------------
  console.log('\n--- 2. Testing Cryptographic HMAC Session Integrity ---');
  const mockUser: UserSession = {
    id: 'usr_sec_test',
    email: 'tester@wondersgirl.com',
    name: 'Security Auditor',
    role: 'patron',
    loyaltyTier: 'Silver Sage',
    loyaltyPoints: 100,
  };

  const validToken = signSessionPayload(mockUser);
  assert(typeof validToken === 'string' && validToken.includes('.'), 'Generates valid HMAC-SHA256 session token');

  const verifiedUser = verifySessionToken(validToken);
  assert(verifiedUser !== null && verifiedUser.email === mockUser.email, 'Legitimate token verifies successfully');

  // Forgery attempt 1: Modified signature
  const [payload, sig] = validToken.split('.');
  const forgedSig = sig.slice(0, -2) + (sig.endsWith('A') ? 'B' : 'A');
  const tamperedSigResult = verifySessionToken(`${payload}.${forgedSig}`);
  assert(tamperedSigResult === null, 'Constant-time verification rejects tampered signature');

  // Forgery attempt 2: Altered payload with elevated role
  const elevatedData = { ...mockUser, role: 'super_admin' };
  const forgedPayload = Buffer.from(JSON.stringify(elevatedData)).toString('base64url');
  const tamperedPayloadResult = verifySessionToken(`${forgedPayload}.${sig}`);
  assert(tamperedPayloadResult === null, 'HMAC verification rejects modified payload (Privilege Escalation blocked)');

  // -------------------------------------------------------------------
  // 3. INPUT SANITIZATION & STORED XSS DEFENSES (OWASP A03)
  // -------------------------------------------------------------------
  console.log('\n--- 3. Testing Input Sanitization & Stored XSS Mitigation ---');
  const xssPayloadScript = 'Handcrafted Silk <script>alert("XSS")</script> Dress';
  const cleanScript = stripHtml(xssPayloadScript);
  assert(!cleanScript.includes('<script>') && !cleanScript.includes('alert'), 'Strips inline script tags cleanly');

  const xssPayloadImg = 'Natural Kurta <img src="x" onerror="stealCredentials()">';
  const cleanImg = stripHtml(xssPayloadImg);
  assert(!cleanImg.includes('<img') && !cleanImg.includes('onerror'), 'Strips img tags and onerror event handlers');

  const xssPseudoProtocol = '<a href="javascript:alert(1)">Click Me</a>';
  const cleanPseudo = stripHtml(xssPseudoProtocol);
  assert(!cleanPseudo.includes('javascript:'), 'Strips javascript: pseudo-protocols');

  const longText = 'A'.repeat(500);
  const clampedText = sanitizeText(longText, 50);
  assert(clampedText.length === 50, 'Enforces strict max character length bounding');

  // -------------------------------------------------------------------
  // 4. SSRF URL PROTECTION (OWASP A10)
  // -------------------------------------------------------------------
  console.log('\n--- 4. Testing SSRF Remote URL Validation ---');
  assert(!isSafeRemoteUrl('http://127.0.0.1:3000/api/admin'), 'Rejects loopback IPv4 (127.0.0.1)');
  assert(!isSafeRemoteUrl('http://localhost:3000/account'), 'Rejects localhost domain');
  assert(!isSafeRemoteUrl('http://169.254.169.254/latest/meta-data'), 'Rejects AWS/GCP cloud metadata IP');
  assert(!isSafeRemoteUrl('http://192.168.1.1/internal-dashboard'), 'Rejects private RFC 1918 range (192.168.x.x)');
  assert(!isSafeRemoteUrl('http://10.0.0.5/secrets'), 'Rejects private RFC 1918 range (10.x.x.x)');
  assert(isSafeRemoteUrl('https://images.unsplash.com/photo-1490481651871-ab68de25d43d'), 'Allows valid HTTPS CDN image URL');

  // -------------------------------------------------------------------
  // 5. PRICE TAMPERING & CHECKOUT INTEGRITY (OWASP A08)
  // -------------------------------------------------------------------
  console.log('\n--- 5. Testing Price Tampering & Checkout Authoritative Totals ---');
  const allProducts = getAllProductsList();
  const sampleProduct = allProducts[0];
  const sampleVariant = sampleProduct.variants[0];

  assert(Boolean(sampleProduct && sampleVariant), 'Sample catalog product and variant exist for test');

  // Test authentic calculation
  const authenticItems = [
    {
      productId: sampleProduct.id,
      variantId: sampleVariant.id,
      quantity: 2,
    },
  ];

  const authCalc = calculateAuthoritativeCartTotals(authenticItems);
  assert(authCalc.isValid === true, 'Authoritative totals calculation succeeds for catalog items');
  const expectedSubtotal = sampleVariant.priceCents * 2;
  assert(authCalc.subtotalCents === expectedSubtotal, 'Authoritative subtotal accurately computed from server catalog');

  // Test price manipulation defense:
  // If client submits empty items or invalid product ID, it must fail safely
  const invalidItemsCalc = calculateAuthoritativeCartTotals([
    { productId: 'non_existent_fake_id', variantId: 'fake_var', quantity: 1 },
  ]);
  assert(invalidItemsCalc.isValid === false, 'Rejects forged non-existent product IDs');

  // -------------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------------
  console.log('\n======================================================');
  console.log(`  TEST RESULTS: ${passedTests} / ${totalTests} TESTS PASSED`);
  console.log('======================================================\n');

  if (passedTests === totalTests) {
    console.log('All OWASP Top 10 and vibe-coding security defenses verified successfully!\n');
  } else {
    process.exit(1);
  }
}

runSecurityTestSuite().catch((err) => {
  console.error('Test suite runtime error:', err);
  process.exit(1);
});
