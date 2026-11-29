import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'wg_session';

// Blocklist for malicious bots, legacy WordPress scanners, and path traversal attempts
const BLOCKED_PATTERNS = [
  /\.php($|\?)/i,
  /wp-admin/i,
  /wp-login/i,
  /xmlrpc/i,
  /admin-ajax\.php/i,
  /\.env($|\?)/i,
  /\/\.git/i,
  /\/\.aws/i,
  /\.\.\//,          // Traversal ../
  /\%2e\%2e/i,       // Encoded traversal ..
];

interface QuickSession {
  id: string;
  email: string;
  name: string;
  role: string;
}

function decodeCookiePayload(token: string): QuickSession | null {
  try {
    const [payload] = token.split('.');
    if (!payload) return null;
    const jsonStr = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const data = JSON.parse(jsonStr);
    if (!data.id || !data.email) return null;
    return data as QuickSession;
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Proactive Probe & Legacy Exploit Blocking (OWASP A01 & A05)
  // The legacy WordPress site was compromised via PHP/WCFM probes.
  // Instantly reject known exploit scanners.
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(pathname) || pattern.test(req.nextUrl.search)) {
      return new NextResponse('Not Found', { status: 404 });
    }
  }

  const sessionCookie = req.cookies.get(COOKIE_NAME)?.value;
  const user = sessionCookie ? decodeCookiePayload(sessionCookie) : null;

  // 2. Defense-in-Depth UI Route Guards (OWASP A01: Broken Access Control)

  // Guard /admin routes - requires super_admin
  if (pathname.startsWith('/admin')) {
    if (!user) {
      const loginUrl = new URL('/account/login', req.nextUrl.origin);
      loginUrl.searchParams.set('returnUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== 'super_admin') {
      const accountUrl = new URL('/account', req.nextUrl.origin);
      accountUrl.searchParams.set('error', 'unauthorized_admin');
      return NextResponse.redirect(accountUrl);
    }
  }

  // Guard /seller and /artisan routes - requires artisan_vendor or super_admin
  if (pathname.startsWith('/seller') || pathname.startsWith('/artisan')) {
    if (!user) {
      const loginUrl = new URL('/account/login', req.nextUrl.origin);
      loginUrl.searchParams.set('returnUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (user.role !== 'artisan_vendor' && user.role !== 'super_admin') {
      const accountUrl = new URL('/account', req.nextUrl.origin);
      accountUrl.searchParams.set('error', 'unauthorized_seller');
      return NextResponse.redirect(accountUrl);
    }
  }

  // Guard customer /account subroutes (orders, settings)
  if (pathname.startsWith('/account') && pathname !== '/account/login') {
    if (!user) {
      const loginUrl = new URL('/account/login', req.nextUrl.origin);
      loginUrl.searchParams.set('returnUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Security Headers Injection (OWASP A05)
  const res = NextResponse.next();

  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', pathname.startsWith('/admin') ? 'DENY' : 'SAMEORIGIN');
  res.headers.set('X-XSS-Protection', '1; mode=block');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (process.env.NODE_ENV === 'production') {
    res.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files with extensions (svg, png, jpg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
