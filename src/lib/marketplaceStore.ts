import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  initialCategories,
  initialProducts,
  SeedProduct,
  SeedVariant,
} from '@/db/seed';
import {
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_PAISE,
  EXPRESS_SHIPPING_PAISE,
} from '@/lib/formatters';
import { sanitizeText, sanitizeMultiline, isSafeRemoteUrl } from '@/lib/sanitizer';

export type MarketplaceRole = 'super_admin' | 'artisan_vendor' | 'patron' | 'guest';

export interface MarketplaceCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
}

export interface MarketplaceUser {
  id: string;
  email: string;
  name: string;
  role: MarketplaceRole;
  loyaltyTier: 'Silver Sage' | 'Golden Ochre' | 'Obsidian Sanctum';
  loyaltyPoints: number;
  isSuspended: boolean;
  createdAt: string;
}

export interface VendorProfile {
  id: string;
  userId: string;
  email: string;
  storeName: string;
  gstin: string;
  pickupAddress: string;
  payoutDetails: string;
  commissionPercent: number;
  kycStatus: 'pending' | 'verified' | 'suspended';
  autoApproveProducts: boolean;
  payoutSettledPaise: number;
  createdAt: string;
}

export interface MarketplaceOrderItem {
  id: string;
  productId: string;
  variantId: string;
  vendorId: string;
  title: string;
  sku: string;
  size: string;
  colorName: string;
  unitPriceCents: number;
  quantity: number;
  totalPriceCents: number;
  imageUrl?: string;
  itemStatus: 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  courierName?: string;
  trackingNumber?: string;
}

export interface MarketplaceOrder {
  id: string;
  orderNumber: string;
  userId?: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  shippingAddress: {
    address: string;
    apartment?: string;
    city: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  subtotalCents: number;
  discountCents: number;
  couponCode?: string;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  status: 'pending' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'fulfilled' | 'cancelled' | 'refunded';
  paymentIntentId?: string;
  paymentGateway: string;
  courierName?: string;
  trackingNumber?: string;
  items: MarketplaceOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountPercent: number;
  minOrderPaise: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface ReturnRequestRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  userEmail: string;
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'refunded';
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettingsRecord {
  freeShippingThresholdPaise: number;
  standardShippingPaise: number;
  expressShippingPaise: number;
  defaultCommissionPercent: number;
}

export interface CustomerAddressRecord {
  id: string;
  userEmail: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  isDefault: boolean;
  createdAt: string;
}

export interface PayoutSettlementRecord {
  id: string;
  vendorId: string;
  amountPaise: number;
  reference: string;
  settledBy: string;
  createdAt: string;
}

interface MarketplaceState {
  categories: MarketplaceCategory[];
  products: SeedProduct[];
  users: MarketplaceUser[];
  vendorProfiles: VendorProfile[];
  orders: MarketplaceOrder[];
  coupons: CouponRecord[];
  returnRequests: ReturnRequestRecord[];
  addresses: CustomerAddressRecord[];
  payouts: PayoutSettlementRecord[];
  settings: StoreSettingsRecord;
}

declare global {
  // eslint-disable-next-line no-var
  var _wgMarketplaceState: MarketplaceState | undefined;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const STATE_FILE = path.join(DATA_DIR, 'marketplace-state.json');

function buildInitialState(): MarketplaceState {
  const baselineUsers: MarketplaceUser[] = [
    {
      id: 'usr_super_admin_01',
      email: 'admin@wondersgirl.com',
      name: 'Eleanor Vance (Store Admin)',
      role: 'super_admin',
      loyaltyTier: 'Obsidian Sanctum',
      loyaltyPoints: 9999,
      isSuspended: false,
      createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
    },
    {
      id: 'usr_artisan_elise',
      email: 'artisan.elise@provencesilk.com',
      name: 'Élise Laurent (Silk & Craft Seller)',
      role: 'artisan_vendor',
      loyaltyTier: 'Golden Ochre',
      loyaltyPoints: 1200,
      isSuspended: false,
      createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
    },
    {
      id: 'usr_artisan_mateo',
      email: 'artisan.mateo@jaipurweaves.in',
      name: 'Mateo & Jaipur Looms',
      role: 'artisan_vendor',
      loyaltyTier: 'Golden Ochre',
      loyaltyPoints: 840,
      isSuspended: false,
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    },
    {
      id: 'usr_priya_sharma',
      email: 'priya.sharma@gmail.com',
      name: 'Priya Sharma',
      role: 'patron',
      loyaltyTier: 'Golden Ochre',
      loyaltyPoints: 680,
      isSuspended: false,
      createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    },
  ];

  const baselineVendors: VendorProfile[] = [
    {
      id: 'vp_elise',
      userId: 'usr_artisan_elise',
      email: 'artisan.elise@provencesilk.com',
      storeName: 'Silk & Pure Weaves Studio',
      gstin: '29ABCDE1234F1Z5',
      pickupAddress: 'Unit 14, Indiranagar Apparel Park, Bengaluru, Karnataka - 560038',
      payoutDetails: 'elise.studio@okhdfcbank',
      commissionPercent: 10,
      kycStatus: 'verified',
      autoApproveProducts: false,
      payoutSettledPaise: 314910,
      createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
    },
    {
      id: 'vp_mateo',
      userId: 'usr_artisan_mateo',
      email: 'artisan.mateo@jaipurweaves.in',
      storeName: 'Jaipur Knitwear & Linen Collective',
      gstin: '08XYZPQ5678G1Z9',
      pickupAddress: 'Plot 22, Sitapura Industrial Area, Jaipur, Rajasthan - 302022',
      payoutDetails: 'jaipurweaves@icici',
      commissionPercent: 12,
      kycStatus: 'verified',
      autoApproveProducts: false,
      payoutSettledPaise: 0,
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    },
  ];

  const seededProducts: SeedProduct[] = initialProducts.map((p) => ({
    ...p,
    vendorId: p.vendorId || 'usr_artisan_elise',
    approvalStatus: 'approved',
    variants: p.variants.map((v) => ({ ...v })),
  }));

  const baselineOrders: MarketplaceOrder[] = [
    {
      id: 'wg_ord_69371',
      orderNumber: 'WG-2026-69371',
      userId: 'usr_priya_sharma',
      customerEmail: 'priya.sharma@gmail.com',
      customerName: 'Priya Sharma',
      customerPhone: '+91 98765 43210',
      shippingAddress: {
        address: 'Flat 402, Tower 3, Lotus Greens, Sector 45',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
      },
      subtotalCents: 499800,
      discountCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 499800,
      status: 'shipped',
      paymentIntentId: 'pay_NlF8w7kL1pQ4vX',
      paymentGateway: 'razorpay',
      courierName: 'Delhivery Express Air',
      trackingNumber: 'DEL-IN-8492048',
      items: [
        {
          id: 'wg_oi_69371_1',
          productId: 'wg-prod-01',
          variantId: 'wg-var-01-s-sage',
          vendorId: 'usr_artisan_elise',
          title: 'Riviera Pure Silk Robe',
          sku: 'WG-RIV-SAGE-S',
          size: 'S',
          colorName: 'Sage Green',
          unitPriceCents: 349900,
          quantity: 1,
          totalPriceCents: 349900,
          imageUrl: seededProducts[0]?.variants[0]?.imageUrl,
          itemStatus: 'shipped',
          courierName: 'Delhivery Express Air',
          trackingNumber: 'DEL-IN-8492048',
        },
        {
          id: 'wg_oi_69371_2',
          productId: 'wg-prod-19',
          variantId: 'wg-var-19-os-floral',
          vendorId: 'usr_artisan_elise',
          title: 'Floral Print Pure Silk Scarf',
          sku: 'WG-CAP-SCARF-OS',
          size: '90x90cm',
          colorName: 'Terracotta Floral',
          unitPriceCents: 149900,
          quantity: 1,
          totalPriceCents: 149900,
          imageUrl: seededProducts[18]?.variants[0]?.imageUrl,
          itemStatus: 'shipped',
          courierName: 'Delhivery Express Air',
          trackingNumber: 'DEL-IN-8492048',
        },
      ],
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
      id: 'wg_ord_41982',
      orderNumber: 'WG-2026-41982',
      userId: 'usr_priya_sharma',
      customerEmail: 'priya.sharma@gmail.com',
      customerName: 'Priya Sharma',
      customerPhone: '+91 98765 43210',
      shippingAddress: {
        address: 'Flat 402, Tower 3, Lotus Greens, Sector 45',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
      },
      subtotalCents: 329900,
      discountCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 329900,
      status: 'delivered',
      paymentIntentId: 'pay_MkD392pLqZ8x01',
      paymentGateway: 'razorpay',
      courierName: 'Bluedart Priority',
      trackingNumber: 'DEL-IN-7182910',
      items: [
        {
          id: 'wg_oi_41982_1',
          productId: 'wg-prod-04',
          variantId: 'wg-var-04-s-black',
          vendorId: 'usr_artisan_elise',
          title: 'Nocturne Pure Silk Slip Dress',
          sku: 'WG-NOC-BLK-S',
          size: 'S',
          colorName: 'Midnight Black',
          unitPriceCents: 329900,
          quantity: 1,
          totalPriceCents: 329900,
          imageUrl: seededProducts[3]?.variants[0]?.imageUrl,
          itemStatus: 'delivered',
          courierName: 'Bluedart Priority',
          trackingNumber: 'DEL-IN-7182910',
        },
      ],
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'wg_ord_10493',
      orderNumber: 'WG-2026-10493',
      customerEmail: 'ananya.kapoor@mumbai.in',
      customerName: 'Ananya Kapoor',
      customerPhone: '+91 98201 55432',
      shippingAddress: {
        address: '14th Road, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
        country: 'India',
      },
      subtotalCents: 299900,
      discountCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 299900,
      status: 'paid',
      paymentIntentId: 'pay_RzP91k2xW7mQ',
      paymentGateway: 'razorpay',
      items: [
        {
          id: 'wg_oi_10493_1',
          productId: 'wg-prod-14',
          variantId: 'wg-var-14-m-beige',
          vendorId: 'usr_artisan_mateo',
          title: 'Fine Ribbed Merino Polo Knit',
          sku: 'WG-KNT-MER-M',
          size: 'M',
          colorName: 'Warm Oatmeal',
          unitPriceCents: 299900,
          quantity: 1,
          totalPriceCents: 299900,
          imageUrl: seededProducts[13]?.variants[0]?.imageUrl,
          itemStatus: 'paid',
        },
      ],
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
  ];

  const baselineCoupons: CouponRecord[] = [
    {
      id: 'cpn_welcome10',
      code: 'WELCOME10',
      discountPercent: 10,
      minOrderPaise: 99900,
      maxUses: 500,
      usedCount: 14,
      isActive: true,
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    },
    {
      id: 'cpn_first10',
      code: 'FIRST10',
      discountPercent: 10,
      minOrderPaise: 0,
      maxUses: 1000,
      usedCount: 28,
      isActive: true,
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    },
    {
      id: 'cpn_festive15',
      code: 'FESTIVE15',
      discountPercent: 15,
      minOrderPaise: 250000,
      maxUses: 200,
      usedCount: 5,
      isActive: true,
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
  ];

  const baselineAddresses: CustomerAddressRecord[] = [
    {
      id: 'addr_priya_1',
      userEmail: 'priya.sharma@gmail.com',
      fullName: 'Priya Sharma',
      phone: '+91 98765 43210',
      addressLine1: 'Flat 402, Lotus Greens, Sector 45',
      landmark: 'Tower 3',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      isDefault: true,
      createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    },
  ];

  const baselinePayouts: PayoutSettlementRecord[] = [
    {
      id: 'pay_settle_01',
      vendorId: 'usr_artisan_elise',
      amountPaise: 314910,
      reference: 'IMPS-409281726',
      settledBy: 'admin@wondersgirl.com',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ];

  return {
    categories: initialCategories.map((c) => ({ ...c })),
    products: seededProducts,
    users: baselineUsers,
    vendorProfiles: baselineVendors,
    orders: baselineOrders,
    coupons: baselineCoupons,
    returnRequests: [],
    addresses: baselineAddresses,
    payouts: baselinePayouts,
    settings: {
      freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
      standardShippingPaise: STANDARD_SHIPPING_PAISE,
      expressShippingPaise: EXPRESS_SHIPPING_PAISE,
      defaultCommissionPercent: 10,
    },
  };
}

function loadState(): MarketplaceState {
  if (globalThis._wgMarketplaceState) {
    return globalThis._wgMarketplaceState;
  }

  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as MarketplaceState;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
        globalThis._wgMarketplaceState = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[MarketplaceStore] Failed to load persisted state file, seeding fresh state:', (err as Error).message);
  }

  const fresh = buildInitialState();
  globalThis._wgMarketplaceState = fresh;
  saveState(fresh);
  return fresh;
}

function saveState(state: MarketplaceState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.warn('[MarketplaceStore] Failed to write state file:', (err as Error).message);
  }
}

function genId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ---------- CATEGORIES ----------

export function getCategoriesList(): MarketplaceCategory[] {
  return loadState().categories;
}

export function createCategoryRecord(input: {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
}): MarketplaceCategory {
  const state = loadState();
  const cleanSlug = slugify(input.slug || input.name);
  if (!cleanSlug) throw new Error('Valid category name or slug is required');
  if (state.categories.some((c) => c.slug === cleanSlug)) {
    throw new Error(`Category slug "${cleanSlug}" already exists`);
  }
  const cat: MarketplaceCategory = {
    id: `cat-${cleanSlug}`,
    slug: cleanSlug,
    name: input.name.trim(),
    description: input.description?.trim() || `${input.name.trim()} collection crafted with pure materials.`,
    imageUrl:
      input.imageUrl?.trim() ||
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
  };
  state.categories.push(cat);
  saveState(state);
  return cat;
}

// ---------- PRODUCTS ----------

export function getAllProductsList(): SeedProduct[] {
  return loadState().products;
}

export function getApprovedStorefrontProducts(): SeedProduct[] {
  return loadState().products.filter(
    (p) => p.isPublished && (p.approvalStatus === 'approved' || p.approvalStatus === undefined)
  );
}

export function getVendorProductsList(vendorId: string): SeedProduct[] {
  return loadState().products.filter((p) => p.vendorId === vendorId);
}

export function getProductByIdOrSlug(idOrSlug: string): SeedProduct | null {
  return (
    loadState().products.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null
  );
}

export interface CreateProductInput {
  title: string;
  description: string;
  categorySlug: string;
  terroirOrigin?: string;
  fabricDetails: string;
  modelMeasurements?: string;
  careGuide?: string;
  badge?: string;
  isFeatured?: boolean;
  isPublished?: boolean;
  vendorId?: string;
  variants: Array<{
    sku?: string;
    colorName: string;
    colorHex: string;
    size: string;
    priceRupees: number;
    compareAtPriceRupees?: number;
    quantityAvailable: number;
    imageUrl: string;
    secondaryImageUrl?: string;
  }>;
}

export function createProductRecord(
  input: CreateProductInput,
  actor: { id: string; role: MarketplaceRole }
): SeedProduct {
  const state = loadState();
  const category = state.categories.find((c) => c.slug === input.categorySlug);
  if (!category) {
    throw new Error(`Unknown category: ${input.categorySlug}`);
  }
  if (!input.variants || input.variants.length === 0) {
    throw new Error('At least one product variant (size/color/price/stock) is required');
  }

  const baseSlug = slugify(input.title) || 'product';
  const uniqueSuffix = crypto.randomBytes(2).toString('hex');
  const slug = state.products.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${uniqueSuffix}`
    : baseSlug;

  const ownerVendorId =
    actor.role === 'super_admin' && input.vendorId ? input.vendorId : actor.id;

  const vendorProf = state.vendorProfiles.find((v) => v.userId === ownerVendorId);
  const autoApprove = actor.role === 'super_admin' || Boolean(vendorProf?.autoApproveProducts);

  const prodId = genId('wg-prod');
  const variants: SeedVariant[] = input.variants.map((v, idx) => {
    const cleanSku =
      v.sku?.trim().toUpperCase() ||
      `WG-${baseSlug.slice(0, 4).toUpperCase()}-${idx + 1}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    return {
      id: genId('wg-var'),
      sku: cleanSku,
      colorName: v.colorName.trim() || 'Natural',
      colorHex: v.colorHex || '#4E604A',
      size: v.size.trim() || 'Free Size',
      priceCents: Math.max(100, Math.round(Number(v.priceRupees) * 100)),
      compareAtPriceCents:
        v.compareAtPriceRupees && Number(v.compareAtPriceRupees) > Number(v.priceRupees)
          ? Math.round(Number(v.compareAtPriceRupees) * 100)
          : undefined,
      quantityAvailable: Math.max(0, Math.floor(Number(v.quantityAvailable) || 0)),
      imageUrl:
        v.imageUrl?.trim() ||
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
      secondaryImageUrl: v.secondaryImageUrl?.trim() || undefined,
    };
  });

  const newProduct: SeedProduct = {
    id: prodId,
    slug,
    title: input.title.trim(),
    description: input.description.trim(),
    categorySlug: category.slug,
    categoryName: category.name,
    terroirOrigin: input.terroirOrigin?.trim() || '100% Pure & Handcrafted',
    fabricDetails: input.fabricDetails.trim(),
    modelMeasurements: input.modelMeasurements?.trim() || undefined,
    careGuide: input.careGuide?.trim() || 'Gentle cold wash or dry clean recommended.',
    badge: input.badge?.trim() || (autoApprove ? 'New Arrival' : undefined),
    isFeatured: actor.role === 'super_admin' ? Boolean(input.isFeatured) : false,
    isPublished: input.isPublished !== false,
    approvalStatus: autoApprove ? 'approved' : 'pending_approval',
    vendorId: ownerVendorId,
    variants,
  };

  state.products.unshift(newProduct);
  saveState(state);
  return newProduct;
}

export function updateProductRecord(
  productId: string,
  patch: Partial<CreateProductInput> & {
    approvalStatus?: 'approved' | 'pending_approval' | 'rejected';
    rejectionReason?: string;
  },
  actor: { id: string; role: MarketplaceRole }
): SeedProduct {
  const state = loadState();
  const idx = state.products.findIndex((p) => p.id === productId);
  if (idx === -1) throw new Error('Product not found');

  const existing = state.products[idx];
  if (actor.role !== 'super_admin' && existing.vendorId !== actor.id) {
    throw new Error('FORBIDDEN_VENDOR_SCOPE');
  }

  if (patch.title !== undefined) existing.title = patch.title.trim();
  if (patch.description !== undefined) existing.description = patch.description.trim();
  if (patch.terroirOrigin !== undefined) existing.terroirOrigin = patch.terroirOrigin.trim();
  if (patch.fabricDetails !== undefined) existing.fabricDetails = patch.fabricDetails.trim();
  if (patch.careGuide !== undefined) existing.careGuide = patch.careGuide.trim();
  if (patch.badge !== undefined) existing.badge = patch.badge.trim() || undefined;
  if (patch.isPublished !== undefined) existing.isPublished = patch.isPublished;

  if (patch.categorySlug) {
    const cat = state.categories.find((c) => c.slug === patch.categorySlug);
    if (cat) {
      existing.categorySlug = cat.slug;
      existing.categoryName = cat.name;
    }
  }

  if (patch.variants && patch.variants.length > 0) {
    existing.variants = patch.variants.map((v, vIdx) => ({
      id: existing.variants[vIdx]?.id || genId('wg-var'),
      sku:
        v.sku?.trim().toUpperCase() ||
        existing.variants[vIdx]?.sku ||
        `WG-SKU-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      colorName: v.colorName.trim(),
      colorHex: v.colorHex || '#4E604A',
      size: v.size.trim(),
      priceCents: Math.max(100, Math.round(Number(v.priceRupees) * 100)),
      compareAtPriceCents:
        v.compareAtPriceRupees && Number(v.compareAtPriceRupees) > Number(v.priceRupees)
          ? Math.round(Number(v.compareAtPriceRupees) * 100)
          : undefined,
      quantityAvailable: Math.max(0, Math.floor(Number(v.quantityAvailable) || 0)),
      imageUrl: v.imageUrl?.trim() || existing.variants[0]?.imageUrl || '',
      secondaryImageUrl: v.secondaryImageUrl?.trim() || undefined,
    }));
  }

  // Admin-only fields
  if (actor.role === 'super_admin') {
    if (patch.isFeatured !== undefined) existing.isFeatured = patch.isFeatured;
    if (patch.approvalStatus !== undefined) {
      existing.approvalStatus = patch.approvalStatus;
      if (patch.approvalStatus === 'approved') existing.rejectionReason = undefined;
    }
    if (patch.rejectionReason !== undefined) existing.rejectionReason = patch.rejectionReason;
    if (patch.vendorId !== undefined) existing.vendorId = patch.vendorId;
  }

  state.products[idx] = existing;
  saveState(state);
  return existing;
}

export function deleteProductRecord(
  productId: string,
  actor: { id: string; role: MarketplaceRole }
): void {
  const state = loadState();
  const idx = state.products.findIndex((p) => p.id === productId);
  if (idx === -1) throw new Error('Product not found');
  if (actor.role !== 'super_admin' && state.products[idx].vendorId !== actor.id) {
    throw new Error('FORBIDDEN_VENDOR_SCOPE');
  }
  state.products.splice(idx, 1);
  saveState(state);
}

export function restockVariantRecord(
  productId: string,
  variantId: string,
  addedQty: number,
  actor: { id: string; role: MarketplaceRole }
): { product: SeedProduct; variant: SeedVariant; previousQty: number; newQty: number } {
  const state = loadState();
  const product = state.products.find((p) => p.id === productId);
  if (!product) throw new Error('Product not found');
  if (actor.role !== 'super_admin' && product.vendorId !== actor.id) {
    throw new Error('FORBIDDEN_VENDOR_SCOPE');
  }
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) throw new Error('Variant not found');

  const previousQty = variant.quantityAvailable;
  const newQty = Math.max(0, previousQty + Math.floor(addedQty));
  variant.quantityAvailable = newQty;
  saveState(state);

  return { product, variant, previousQty, newQty };
}

// ---------- ORDERS & SUB-ORDER SPLITTING ----------

export function getAllOrdersList(): MarketplaceOrder[] {
  return [...loadState().orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getCustomerOrdersList(email: string): MarketplaceOrder[] {
  const clean = email.trim().toLowerCase();
  return getAllOrdersList().filter((o) => o.customerEmail.toLowerCase() === clean);
}

export function getOrderRecordByIdOrNumber(idOrNumber: string): MarketplaceOrder | null {
  const clean = idOrNumber.trim().toUpperCase();
  const state = loadState();
  const match = state.orders.find(
    (o) => o.id.toUpperCase() === clean || o.orderNumber.toUpperCase() === clean
  );
  return match || null;
}

export interface VendorScopedOrder {
  orderId: string;
  orderNumber: string;
  customerName: string;
  shippingCity: string;
  shippingState?: string;
  shippingAddress: MarketplaceOrder['shippingAddress'];
  paymentGateway: string;
  vendorItems: MarketplaceOrderItem[];
  vendorGrossPaise: number;
  commissionPercent: number;
  commissionPaise: number;
  vendorNetPaise: number;
  fulfillmentStatus: string;
  trackingNumber?: string;
  courierName?: string;
  createdAt: string;
}

export function getVendorOrdersList(vendorId: string): VendorScopedOrder[] {
  const state = loadState();
  const vendorProf = state.vendorProfiles.find((v) => v.userId === vendorId);
  const commissionPercent = vendorProf?.commissionPercent ?? state.settings.defaultCommissionPercent;

  const scoped: VendorScopedOrder[] = [];
  for (const order of getAllOrdersList()) {
    const vItems = order.items.filter((i) => i.vendorId === vendorId);
    if (vItems.length === 0) continue;

    const gross = vItems.reduce((sum, i) => sum + i.totalPriceCents, 0);
    const comm = Math.round((gross * commissionPercent) / 100);
    const firstStatus = vItems[0]?.itemStatus || 'paid';
    const allSameStatus = vItems.every((i) => i.itemStatus === firstStatus);

    scoped.push({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      shippingCity: order.shippingAddress.city,
      shippingState: order.shippingAddress.state,
      shippingAddress: order.shippingAddress,
      paymentGateway: order.paymentGateway,
      vendorItems: vItems,
      vendorGrossPaise: gross,
      commissionPercent,
      commissionPaise: comm,
      vendorNetPaise: gross - comm,
      fulfillmentStatus: allSameStatus ? firstStatus : 'mixed',
      trackingNumber: vItems.find((i) => i.trackingNumber)?.trackingNumber || order.trackingNumber,
      courierName: vItems.find((i) => i.courierName)?.courierName || order.courierName,
      createdAt: order.createdAt,
    });
  }
  return scoped;
}

export function createOrderRecord(input: {
  orderNumber: string;
  userId?: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  shippingAddress: MarketplaceOrder['shippingAddress'];
  subtotalCents: number;
  discountCents?: number;
  couponCode?: string;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  paymentIntentId?: string;
  paymentGateway: string;
  items: Array<{
    productId: string;
    variantId: string;
    title: string;
    variantSku: string;
    size: string;
    colorName: string;
    priceCents: number;
    quantity: number;
    imageUrl?: string;
  }>;
}): MarketplaceOrder {
  const state = loadState();
  const now = new Date().toISOString();

  const orderItems: MarketplaceOrderItem[] = input.items.map((item) => {
    const prod = state.products.find((p) => p.id === item.productId);
    const variant = prod?.variants.find((v) => v.id === item.variantId);
    if (variant) {
      variant.quantityAvailable = Math.max(0, variant.quantityAvailable - item.quantity);
    }
    const authoritativePriceCents = variant ? variant.priceCents : item.priceCents;

    return {
      id: genId('wg_oi'),
      productId: item.productId,
      variantId: item.variantId,
      vendorId: prod?.vendorId || 'usr_artisan_elise',
      title: prod ? prod.title : sanitizeText(item.title, 150),
      sku: variant ? variant.sku : sanitizeText(item.variantSku, 50),
      size: variant ? variant.size : sanitizeText(item.size, 30),
      colorName: variant ? variant.colorName : sanitizeText(item.colorName, 50),
      unitPriceCents: authoritativePriceCents,
      quantity: item.quantity,
      totalPriceCents: authoritativePriceCents * item.quantity,
      imageUrl: item.imageUrl || variant?.imageUrl,
      itemStatus: 'paid',
    };
  });

  if (input.couponCode) {
    const cpn = state.coupons.find(
      (c) => c.code.toUpperCase() === input.couponCode!.trim().toUpperCase()
    );
    if (cpn) cpn.usedCount += 1;
  }

  // Award Wonders Circle points (1 point per ₹100 spent)
  const earnedPoints = Math.floor(input.totalCents / 10000);
  if (earnedPoints > 0) {
    const usr = state.users.find(
      (u) => u.email.toLowerCase() === input.customerEmail.toLowerCase()
    );
    if (usr) usr.loyaltyPoints += earnedPoints;
  }

  const order: MarketplaceOrder = {
    id: genId('wg_ord'),
    orderNumber: input.orderNumber,
    userId: input.userId,
    customerEmail: input.customerEmail,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    shippingAddress: input.shippingAddress,
    subtotalCents: input.subtotalCents,
    discountCents: input.discountCents || 0,
    couponCode: input.couponCode,
    shippingCents: input.shippingCents,
    taxCents: input.taxCents,
    totalCents: input.totalCents,
    status: input.paymentGateway === 'cod' ? 'pending' : 'paid',
    paymentIntentId: input.paymentIntentId || `pi_${Date.now()}`,
    paymentGateway: input.paymentGateway,
    items: orderItems,
    createdAt: now,
    updatedAt: now,
  };

  state.orders.unshift(order);
  saveState(state);
  return order;
}

export function updateOrderAdminStatus(
  orderId: string,
  status: MarketplaceOrder['status'],
  tracking?: { courierName?: string; trackingNumber?: string }
): MarketplaceOrder {
  const state = loadState();
  const order = state.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  if (!order) throw new Error('Order not found');

  order.status = status;
  if (tracking?.courierName !== undefined) order.courierName = tracking.courierName;
  if (tracking?.trackingNumber !== undefined) order.trackingNumber = tracking.trackingNumber;
  order.updatedAt = new Date().toISOString();

  // Mirror status down to items when admin overrides parent
  const mappedItemStatus: MarketplaceOrderItem['itemStatus'] =
    status === 'fulfilled'
      ? 'shipped'
      : status === 'pending'
      ? 'paid'
      : (status as MarketplaceOrderItem['itemStatus']);

  order.items.forEach((item) => {
    item.itemStatus = mappedItemStatus;
    if (tracking?.courierName) item.courierName = tracking.courierName;
    if (tracking?.trackingNumber) item.trackingNumber = tracking.trackingNumber;
  });

  saveState(state);
  return order;
}

export function updateVendorOrderFulfillmentRecord(
  orderId: string,
  vendorId: string,
  itemStatus: 'packed' | 'shipped' | 'delivered',
  tracking?: { courierName?: string; trackingNumber?: string }
): MarketplaceOrder {
  const state = loadState();
  const order = state.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  if (!order) throw new Error('Order not found');

  const vendorItems = order.items.filter((i) => i.vendorId === vendorId);
  if (vendorItems.length === 0) {
    throw new Error('FORBIDDEN_VENDOR_SCOPE');
  }

  vendorItems.forEach((item) => {
    item.itemStatus = itemStatus;
    if (tracking?.courierName) item.courierName = tracking.courierName;
    if (tracking?.trackingNumber) item.trackingNumber = tracking.trackingNumber;
  });

  // Sync parent status if all items match
  if (order.items.every((i) => i.itemStatus === itemStatus)) {
    order.status = itemStatus;
    if (tracking?.courierName) order.courierName = tracking.courierName;
    if (tracking?.trackingNumber) order.trackingNumber = tracking.trackingNumber;
  } else if (itemStatus === 'shipped' && order.status === 'paid') {
    order.status = 'packed';
  }
  order.updatedAt = new Date().toISOString();

  saveState(state);
  return order;
}

export function cancelCustomerOrder(orderId: string, customerEmail: string): MarketplaceOrder {
  const state = loadState();
  const order = state.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  if (!order) throw new Error('Order not found');
  if (order.customerEmail.toLowerCase() !== customerEmail.toLowerCase()) {
    throw new Error('FORBIDDEN_ORDER_OWNER');
  }
  if (['shipped', 'delivered', 'fulfilled', 'refunded'].includes(order.status)) {
    throw new Error('Order has already been shipped and cannot be cancelled directly. Please submit a 7-day return request instead.');
  }
  order.status = 'cancelled';
  order.items.forEach((i) => {
    i.itemStatus = 'cancelled';
    // Restore inventory
    const prod = state.products.find((p) => p.id === i.productId);
    const variant = prod?.variants.find((v) => v.id === i.variantId);
    if (variant) variant.quantityAvailable += i.quantity;
  });
  order.updatedAt = new Date().toISOString();
  saveState(state);
  return order;
}

// ---------- RETURN REQUESTS ----------

export function getReturnRequestsList(userEmail?: string): ReturnRequestRecord[] {
  const list = [...loadState().returnRequests].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  if (userEmail) {
    return list.filter((r) => r.userEmail.toLowerCase() === userEmail.toLowerCase());
  }
  return list;
}

export function createReturnRequestRecord(input: {
  orderId: string;
  userEmail: string;
  reason: string;
}): ReturnRequestRecord {
  const state = loadState();
  const order = state.orders.find((o) => o.id === input.orderId || o.orderNumber === input.orderId);
  if (!order) throw new Error('Order not found');
  if (order.customerEmail.toLowerCase() !== input.userEmail.toLowerCase()) {
    throw new Error('FORBIDDEN_ORDER_OWNER');
  }
  const existing = state.returnRequests.find(
    (r) => r.orderId === order.id && r.status !== 'rejected'
  );
  if (existing) {
    throw new Error('A return request for this order is already open.');
  }

  const reqRecord: ReturnRequestRecord = {
    id: genId('ret'),
    orderId: order.id,
    orderNumber: order.orderNumber,
    userEmail: input.userEmail,
    reason: sanitizeMultiline(input.reason, 500),
    status: 'requested',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  state.returnRequests.unshift(reqRecord);
  saveState(state);
  return reqRecord;
}

export function processReturnRequestRecord(
  requestId: string,
  decision: 'approved' | 'rejected' | 'refunded',
  adminNote?: string
): ReturnRequestRecord {
  const state = loadState();
  const reqRecord = state.returnRequests.find((r) => r.id === requestId);
  if (!reqRecord) throw new Error('Return request not found');

  reqRecord.status = decision;
  if (adminNote !== undefined) reqRecord.adminNote = adminNote;
  reqRecord.updatedAt = new Date().toISOString();

  if (decision === 'refunded') {
    const order = state.orders.find((o) => o.id === reqRecord.orderId);
    if (order) {
      order.status = 'refunded';
      order.items.forEach((i) => {
        i.itemStatus = 'refunded';
      });
      order.updatedAt = new Date().toISOString();
    }
  }

  saveState(state);
  return reqRecord;
}

// ---------- VENDORS & PAYOUT LEDGER ----------

export function getVendorProfilesList(): VendorProfile[] {
  return loadState().vendorProfiles;
}

export function getVendorProfileByUserId(userId: string): VendorProfile | null {
  return loadState().vendorProfiles.find((v) => v.userId === userId) || null;
}

export function upsertVendorProfileRecord(
  userId: string,
  email: string,
  patch: Partial<VendorProfile>
): VendorProfile {
  const state = loadState();
  let vp = state.vendorProfiles.find((v) => v.userId === userId);
  if (!vp) {
    vp = {
      id: genId('vp'),
      userId,
      email,
      storeName: patch.storeName || `${email.split('@')[0]} Boutique`,
      gstin: patch.gstin || '',
      pickupAddress: patch.pickupAddress || '',
      payoutDetails: patch.payoutDetails || '',
      commissionPercent: patch.commissionPercent ?? state.settings.defaultCommissionPercent,
      kycStatus: patch.kycStatus || 'verified',
      autoApproveProducts: Boolean(patch.autoApproveProducts),
      payoutSettledPaise: 0,
      createdAt: new Date().toISOString(),
    };
    state.vendorProfiles.push(vp);
  } else {
    if (patch.storeName !== undefined) vp.storeName = patch.storeName;
    if (patch.gstin !== undefined) vp.gstin = patch.gstin;
    if (patch.pickupAddress !== undefined) vp.pickupAddress = patch.pickupAddress;
    if (patch.payoutDetails !== undefined) vp.payoutDetails = patch.payoutDetails;
    if (patch.commissionPercent !== undefined) vp.commissionPercent = Number(patch.commissionPercent);
    if (patch.kycStatus !== undefined) vp.kycStatus = patch.kycStatus;
    if (patch.autoApproveProducts !== undefined) vp.autoApproveProducts = patch.autoApproveProducts;
  }
  saveState(state);
  return vp;
}

export interface VendorEarningsSummary {
  vendorId: string;
  storeName: string;
  commissionPercent: number;
  grossSalesPaise: number;
  totalCommissionPaise: number;
  netEarnedPaise: number;
  settledPaise: number;
  pendingPayoutPaise: number;
  payoutHistory: PayoutSettlementRecord[];
}

export function getVendorEarningsSummary(vendorId: string): VendorEarningsSummary {
  const state = loadState();
  const vp = state.vendorProfiles.find((v) => v.userId === vendorId);
  const commissionPercent = vp?.commissionPercent ?? state.settings.defaultCommissionPercent;

  let gross = 0;
  for (const order of state.orders) {
    if (order.status === 'cancelled' || order.status === 'refunded') continue;
    for (const item of order.items) {
      if (item.vendorId === vendorId && item.itemStatus !== 'cancelled' && item.itemStatus !== 'refunded') {
        gross += item.totalPriceCents;
      }
    }
  }

  const totalCommission = Math.round((gross * commissionPercent) / 100);
  const netEarned = gross - totalCommission;
  const settled = vp?.payoutSettledPaise || 0;
  const pending = Math.max(0, netEarned - settled);

  return {
    vendorId,
    storeName: vp?.storeName || 'Registered Seller',
    commissionPercent,
    grossSalesPaise: gross,
    totalCommissionPaise: totalCommission,
    netEarnedPaise: netEarned,
    settledPaise: settled,
    pendingPayoutPaise: pending,
    payoutHistory: state.payouts.filter((p) => p.vendorId === vendorId),
  };
}

export function settleVendorPayoutRecord(
  vendorId: string,
  amountPaise: number,
  reference: string,
  settledBy: string
): PayoutSettlementRecord {
  const state = loadState();
  const vp = state.vendorProfiles.find((v) => v.userId === vendorId);
  if (!vp) throw new Error('Vendor profile not found');
  if (amountPaise <= 0) throw new Error('Settlement amount must be positive');

  const record: PayoutSettlementRecord = {
    id: genId('pay_settle'),
    vendorId,
    amountPaise,
    reference: reference.trim() || `IMPS-${Date.now()}`,
    settledBy,
    createdAt: new Date().toISOString(),
  };

  vp.payoutSettledPaise += amountPaise;
  state.payouts.unshift(record);
  saveState(state);
  return record;
}

// ---------- COUPONS ----------

export function getCouponsList(): CouponRecord[] {
  return loadState().coupons;
}

export function validateCouponCode(
  code: string,
  subtotalPaise: number
): { valid: boolean; coupon?: CouponRecord; discountPaise?: number; error?: string } {
  const clean = code.trim().toUpperCase();
  const coupon = loadState().coupons.find((c) => c.code.toUpperCase() === clean);
  if (!coupon) {
    return { valid: false, error: 'Invalid promo code. Check spelling and try again.' };
  }
  if (!coupon.isActive) {
    return { valid: false, error: 'This promo code is currently inactive.' };
  }
  if (coupon.usedCount >= coupon.maxUses) {
    return { valid: false, error: 'This promo code has reached its redemption limit.' };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    return {
      valid: false,
      error: `Minimum order of ₹${Math.round(coupon.minOrderPaise / 100)} required for ${coupon.code}.`,
    };
  }
  const discountPaise = Math.round((subtotalPaise * coupon.discountPercent) / 100);
  return { valid: true, coupon, discountPaise };
}

export function createCouponRecord(input: {
  code: string;
  discountPercent: number;
  minOrderRupees?: number;
  maxUses?: number;
}): CouponRecord {
  const state = loadState();
  const cleanCode = input.code.trim().toUpperCase();
  if (!cleanCode) throw new Error('Coupon code cannot be empty');
  if (state.coupons.some((c) => c.code === cleanCode)) {
    throw new Error(`Coupon "${cleanCode}" already exists`);
  }

  const cpn: CouponRecord = {
    id: genId('cpn'),
    code: cleanCode,
    discountPercent: Math.min(80, Math.max(1, Math.round(input.discountPercent))),
    minOrderPaise: Math.max(0, Math.round((input.minOrderRupees || 0) * 100)),
    maxUses: Math.max(1, Math.round(input.maxUses || 500)),
    usedCount: 0,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  state.coupons.unshift(cpn);
  saveState(state);
  return cpn;
}

export function toggleCouponRecord(id: string): CouponRecord {
  const state = loadState();
  const cpn = state.coupons.find((c) => c.id === id);
  if (!cpn) throw new Error('Coupon not found');
  cpn.isActive = !cpn.isActive;
  saveState(state);
  return cpn;
}

// ---------- USERS & ROLE GOVERNANCE ----------

export function getAllUsersList(): MarketplaceUser[] {
  return loadState().users;
}

export function findOrRegisterUserRecord(email: string, name?: string): MarketplaceUser {
  const state = loadState();
  const clean = email.trim().toLowerCase();
  const existing = state.users.find((u) => u.email.toLowerCase() === clean);
  if (existing) return existing;

  let role: MarketplaceRole = 'patron';
  if (clean === 'admin@wondersgirl.com' || clean.startsWith('admin.')) {
    role = 'super_admin';
  } else if (clean.startsWith('artisan.') || clean.includes('artisan') || clean.includes('seller')) {
    role = 'artisan_vendor';
  }

  const newUser: MarketplaceUser = {
    id: genId('usr'),
    email: clean,
    name: name || clean.split('@')[0],
    role,
    loyaltyTier: 'Silver Sage',
    loyaltyPoints: 100,
    isSuspended: false,
    createdAt: new Date().toISOString(),
  };
  state.users.push(newUser);

  if (role === 'artisan_vendor') {
    upsertVendorProfileRecord(newUser.id, clean, {
      storeName: `${newUser.name} Store`,
      kycStatus: 'pending',
    });
  } else {
    saveState(state);
  }
  return newUser;
}

export function updateUserGovernanceRecord(
  userIdOrEmail: string,
  patch: { role?: MarketplaceRole; isSuspended?: boolean; loyaltyPoints?: number }
): MarketplaceUser {
  const state = loadState();
  const user = state.users.find(
    (u) => u.id === userIdOrEmail || u.email.toLowerCase() === userIdOrEmail.toLowerCase()
  );
  if (!user) throw new Error('User not found');

  if (patch.role !== undefined) {
    user.role = patch.role;
    if (patch.role === 'artisan_vendor') {
      const existingVp = state.vendorProfiles.find((v) => v.userId === user.id);
      if (!existingVp) {
        state.vendorProfiles.push({
          id: genId('vp'),
          userId: user.id,
          email: user.email,
          storeName: `${user.name} Boutique`,
          gstin: '',
          pickupAddress: '',
          payoutDetails: '',
          commissionPercent: state.settings.defaultCommissionPercent,
          kycStatus: 'verified',
          autoApproveProducts: false,
          payoutSettledPaise: 0,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }
  if (patch.isSuspended !== undefined) user.isSuspended = patch.isSuspended;
  if (patch.loyaltyPoints !== undefined) user.loyaltyPoints = Math.max(0, patch.loyaltyPoints);

  saveState(state);
  return user;
}

// ---------- CUSTOMER ADDRESSES ----------

export function getCustomerAddressesList(email: string): CustomerAddressRecord[] {
  return loadState().addresses.filter(
    (a) => a.userEmail.toLowerCase() === email.trim().toLowerCase()
  );
}

export function saveCustomerAddressRecord(
  email: string,
  input: Omit<CustomerAddressRecord, 'id' | 'userEmail' | 'createdAt'>
): CustomerAddressRecord {
  const state = loadState();
  const cleanEmail = email.trim().toLowerCase();
  if (input.isDefault) {
    state.addresses.forEach((a) => {
      if (a.userEmail.toLowerCase() === cleanEmail) a.isDefault = false;
    });
  }
  const addr: CustomerAddressRecord = {
    id: genId('addr'),
    userEmail: cleanEmail,
    fullName: sanitizeText(input.fullName, 100),
    phone: sanitizeText(input.phone, 20),
    addressLine1: sanitizeMultiline(input.addressLine1, 255),
    landmark: input.landmark ? sanitizeText(input.landmark, 100) : undefined,
    city: sanitizeText(input.city, 100),
    state: sanitizeText(input.state, 100),
    postalCode: sanitizeText(input.postalCode, 20),
    isDefault: Boolean(input.isDefault),
    createdAt: new Date().toISOString(),
  };
  state.addresses.unshift(addr);
  saveState(state);
  return addr;
}

export function deleteCustomerAddressRecord(email: string, id: string): void {
  const state = loadState();
  const idx = state.addresses.findIndex(
    (a) => a.id === id && a.userEmail.toLowerCase() === email.trim().toLowerCase()
  );
  if (idx !== -1) {
    state.addresses.splice(idx, 1);
    saveState(state);
  }
}

// ---------- STORE SETTINGS ----------

export function getStoreSettingsRecord(): StoreSettingsRecord {
  return loadState().settings;
}

export function updateStoreSettingsRecord(
  patch: Partial<StoreSettingsRecord>
): StoreSettingsRecord {
  const state = loadState();
  if (patch.freeShippingThresholdPaise !== undefined) {
    state.settings.freeShippingThresholdPaise = Math.max(0, Number(patch.freeShippingThresholdPaise));
  }
  if (patch.standardShippingPaise !== undefined) {
    state.settings.standardShippingPaise = Math.max(0, Number(patch.standardShippingPaise));
  }
  if (patch.expressShippingPaise !== undefined) {
    state.settings.expressShippingPaise = Math.max(0, Number(patch.expressShippingPaise));
  }
  if (patch.defaultCommissionPercent !== undefined) {
    state.settings.defaultCommissionPercent = Math.min(50, Math.max(0, Number(patch.defaultCommissionPercent)));
  }
  saveState(state);
  return state.settings;
}

// ---------- CART & CHECKOUT INTEGRITY (OWASP A08) ----------

export interface AuthoritativeTotalsResult {
  isValid: boolean;
  error?: string;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  resolvedItems: Array<{
    productId: string;
    variantId: string;
    title: string;
    variantSku: string;
    size: string;
    colorName: string;
    priceCents: number;
    quantity: number;
    imageUrl?: string;
  }>;
}

export function calculateAuthoritativeCartTotals(
  items: Array<{ productId: string; variantId: string; quantity: number }>,
  couponCode?: string,
  shippingMethod: 'standard' | 'express' = 'standard'
): AuthoritativeTotalsResult {
  const state = loadState();
  if (!items || !Array.isArray(items) || items.length === 0) {
    return {
      isValid: false,
      error: 'Cannot calculate totals for empty items list',
      subtotalCents: 0,
      discountCents: 0,
      shippingCents: 0,
      taxCents: 0,
      totalCents: 0,
      resolvedItems: [],
    };
  }

  let subtotalCents = 0;
  const resolvedItems: AuthoritativeTotalsResult['resolvedItems'] = [];

  for (const item of items) {
    const prod = state.products.find((p) => p.id === item.productId);
    if (!prod) {
      return {
        isValid: false,
        error: `Product '${item.productId}' does not exist in active catalog`,
        subtotalCents: 0,
        discountCents: 0,
        shippingCents: 0,
        taxCents: 0,
        totalCents: 0,
        resolvedItems: [],
      };
    }

    const variant = prod.variants.find((v) => v.id === item.variantId);
    if (!variant) {
      return {
        isValid: false,
        error: `Variant '${item.variantId}' does not exist for product '${prod.title}'`,
        subtotalCents: 0,
        discountCents: 0,
        shippingCents: 0,
        taxCents: 0,
        totalCents: 0,
        resolvedItems: [],
      };
    }

    const authoritativeUnitPrice = variant.priceCents;
    const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
    subtotalCents += authoritativeUnitPrice * quantity;

    resolvedItems.push({
      productId: prod.id,
      variantId: variant.id,
      title: prod.title,
      variantSku: variant.sku,
      size: variant.size,
      colorName: variant.colorName,
      priceCents: authoritativeUnitPrice,
      quantity,
      imageUrl: variant.imageUrl || prod.variants[0]?.imageUrl,
    });
  }

  let discountCents = 0;
  if (couponCode) {
    const couponRes = validateCouponCode(couponCode, subtotalCents);
    if (couponRes.valid && couponRes.discountPaise) {
      discountCents = couponRes.discountPaise;
    }
  }

  const settings = getStoreSettingsRecord();
  const freeThreshold = settings.freeShippingThresholdPaise ?? FREE_SHIPPING_THRESHOLD_PAISE;
  const discountedSubtotal = Math.max(0, subtotalCents - discountCents);

  let shippingCents = 0;
  if (discountedSubtotal < freeThreshold) {
    shippingCents =
      shippingMethod === 'express'
        ? (settings.expressShippingPaise ?? EXPRESS_SHIPPING_PAISE)
        : (settings.standardShippingPaise ?? STANDARD_SHIPPING_PAISE);
  }

  const taxCents = Math.round(discountedSubtotal * 0.05); // 5% GST
  const totalCents = discountedSubtotal + shippingCents;

  return {
    isValid: true,
    subtotalCents,
    discountCents,
    shippingCents,
    taxCents,
    totalCents,
    resolvedItems,
  };
}
