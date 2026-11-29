/**
 * Universal Currency & E-commerce Helper for Indian Market (INR ₹)
 * Standardizes rupee formatting across all components, cart, and checkout.
 */

export function formatINR(amountInPaise: number): string {
  const rupees = Math.round((amountInPaise || 0) / 100);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatINRWithDecimals(amountInPaise: number): string {
  const rupees = (amountInPaise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export const FREE_SHIPPING_THRESHOLD_PAISE = 99900; // Free delivery above ₹999.00
export const STANDARD_SHIPPING_PAISE = 9900; // ₹99.00
export const EXPRESS_SHIPPING_PAISE = 19900; // ₹199.00
