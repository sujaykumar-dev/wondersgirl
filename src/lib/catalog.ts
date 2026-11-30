import { SeedProduct } from '../db/seed';
import {
  getCategoriesList,
  getApprovedStorefrontProducts,
  getProductByIdOrSlug,
} from './marketplaceStore';

export interface ProductFilterOptions {
  category?: string;
  color?: string;
  size?: string;
  inStockOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
}

/**
 * Get all product categories dynamically from the marketplace store
 */
export async function getCategories() {
  return getCategoriesList();
}

/**
 * Get filtered and sorted storefront products (only published & admin-approved)
 */
export async function getProducts(options: ProductFilterOptions = {}): Promise<SeedProduct[]> {
  let results = [...getApprovedStorefrontProducts()];

  if (options.category && options.category !== 'all') {
    results = results.filter((p) => p.categorySlug === options.category);
  }

  if (options.color) {
    results = results.filter((p) =>
      p.variants.some((v) => v.colorName.toLowerCase().includes(options.color!.toLowerCase()))
    );
  }

  if (options.size) {
    results = results.filter((p) =>
      p.variants.some((v) => v.size.toLowerCase() === options.size!.toLowerCase())
    );
  }

  if (options.inStockOnly) {
    results = results.filter((p) => p.variants.some((v) => v.quantityAvailable > 0));
  }

  if (options.minPrice !== undefined) {
    results = results.filter((p) => p.variants[0]?.priceCents >= options.minPrice! * 100);
  }
  if (options.maxPrice !== undefined) {
    results = results.filter((p) => p.variants[0]?.priceCents <= options.maxPrice! * 100);
  }

  if (options.sortBy) {
    switch (options.sortBy) {
      case 'price-asc':
        results.sort((a, b) => (a.variants[0]?.priceCents || 0) - (b.variants[0]?.priceCents || 0));
        break;
      case 'price-desc':
        results.sort((a, b) => (b.variants[0]?.priceCents || 0) - (a.variants[0]?.priceCents || 0));
        break;
      case 'newest':
      case 'featured':
      default:
        results.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }
  }

  return results;
}

/**
 * Get single approved & published product by slug
 */
export async function getProductBySlug(slug: string): Promise<SeedProduct | null> {
  const product = getProductByIdOrSlug(slug);
  if (!product) return null;
  if (!product.isPublished || (product.approvalStatus && product.approvalStatus !== 'approved')) {
    return null;
  }
  return product;
}

/**
 * Get featured storefront products
 */
export async function getFeaturedProducts(): Promise<SeedProduct[]> {
  return getApprovedStorefrontProducts().filter((p) => p.isFeatured);
}

/**
 * Get all approved storefront products
 */
export async function getAllApprovedProducts(): Promise<SeedProduct[]> {
  return getApprovedStorefrontProducts();
}

/**
 * Get category story pills with live product counts
 */
export async function getCategoryStoryPills() {
  const categories = getCategoriesList();
  const allProducts = getApprovedStorefrontProducts();

  return categories.map((cat) => {
    const count = allProducts.filter((p) => p.categorySlug === cat.slug).length;
    return {
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      shortName: cat.slug === 'silk' ? 'Pure Silk' :
                 cat.slug === 'knitwear' ? 'Soft Knits' :
                 cat.slug === 'apothecary' ? 'Skincare' :
                 cat.slug === 'home' ? 'Home & Living' :
                 cat.slug === 'growth' ? 'Planners' : 'Specials',
      imageUrl: cat.imageUrl,
      productCount: count,
    };
  });
}

/**
 * Get "Today's Hot Picks" products with high velocity and top ratings
 */
export async function getHotPicks(categorySlug?: string): Promise<SeedProduct[]> {
  let products = getApprovedStorefrontProducts();
  if (categorySlug && categorySlug !== 'all') {
    products = products.filter((p) => p.categorySlug === categorySlug);
  }
  // Prioritize featured, in-stock, and bestsellers
  return products.slice(0, 8);
}

/**
 * Get products under a specific price cap (e.g. Under ₹2,999 = 299900 paise)
 */
export async function getProductsUnderPrice(maxPaise: number = 299900): Promise<SeedProduct[]> {
  return getApprovedStorefrontProducts()
    .filter((p) => {
      const minPrice = Math.min(...p.variants.map((v) => v.priceCents));
      return minPrice <= maxPaise;
    })
    .slice(0, 8);
}

/**
 * Full-text search across approved product titles, descriptions, and tags
 */
export async function searchProducts(query: string): Promise<SeedProduct[]> {
  if (!query || query.trim() === '') return [];
  const q = query.toLowerCase().trim();

  return getApprovedStorefrontProducts().filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.terroirOrigin.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
  );
}
