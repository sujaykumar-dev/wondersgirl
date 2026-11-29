/**
 * Input sanitization, XSS mitigation, and security validation helpers
 */

// Strip HTML tags and dangerous characters
export function stripHtml(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove <script>...</script>
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')   // Remove <style>...</style>
    .replace(/<[^>]+>/g, '')                                             // Strip remaining tags
    .replace(/javascript:/gi, '')                                       // Strip javascript: pseudo-protocols
    .replace(/on\w+\s*=/gi, '')                                         // Strip event handlers (e.g. onerror=)
    .trim();
}

/**
 * Escape HTML special characters for safe output representation
 */
export function escapeHtml(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitize simple text fields (names, titles, labels) with strict length clamping
 */
export function sanitizeText(val: unknown, maxLength = 255): string {
  if (typeof val !== 'string') return '';
  const stripped = stripHtml(val);
  // Remove control characters except newline and tab
  const cleaned = stripped.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return cleaned.slice(0, maxLength).trim();
}

/**
 * Sanitize multi-line descriptions, notes, and addresses
 */
export function sanitizeMultiline(val: unknown, maxLength = 2000): string {
  if (typeof val !== 'string') return '';
  const stripped = stripHtml(val);
  const cleaned = stripped.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  return cleaned.slice(0, maxLength).trim();
}

/**
 * Validate that an image or resource URL is safe against SSRF attacks
 * Disallows loopback, cloud metadata IPs, and private network ranges
 */
export function isSafeRemoteUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);

    // Only allow HTTP/HTTPS
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    // In production, enforce HTTPS exclusively
    if (process.env.NODE_ENV === 'production' && parsed.protocol !== 'https:') {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();

    // Block localhost and loopback names
    if (
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1'
    ) {
      return false;
    }

    // Block cloud provider metadata endpoints (AWS, GCP, Azure, DigitalOcean)
    if (
      hostname === '169.254.169.254' ||
      hostname === 'metadata.google.internal' ||
      hostname === 'metadata'
    ) {
      return false;
    }

    // Block private IPv4 ranges (RFC 1918)
    const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
    const match = hostname.match(ipv4Regex);
    if (match) {
      const first = parseInt(match[1], 10);
      const second = parseInt(match[2], 10);

      // 10.0.0.0/8
      if (first === 10) return false;
      // 172.16.0.0/12
      if (first === 172 && second >= 16 && second <= 31) return false;
      // 192.168.0.0/16
      if (first === 192 && second === 168) return false;
      // 127.0.0.0/8
      if (first === 127) return false;
      // Link-local 169.254.0.0/16
      if (first === 169 && second === 254) return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Validate Indian Phone Number (10 digits, optional +91)
 */
export function isValidIndianPhone(phone: string): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s-]/g, '');
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
}

/**
 * Validate Indian Postal PIN Code (6 digits)
 */
export function isValidIndianPinCode(pincode: string): boolean {
  if (!pincode) return false;
  const cleaned = pincode.trim();
  return /^[1-9][0-9]{5}$/.test(cleaned);
}
