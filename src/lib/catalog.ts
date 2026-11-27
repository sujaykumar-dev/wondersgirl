import { initialProducts, initialCategories, SeedProduct } from '../db/seed';
import { getCache, setCache } from './redis';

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
 * Get all product categories with cached sub-second retrieval
 */
export async function getCategories() {
  const cacheKey = 'wg:categories:all';
  const cached = await getCache<typeof initialCategories>(cacheKey);
  if (cached) return cached;

  const categories = initialCategories;
  await setCache(cacheKey, categories, 3600); // 1 hr TTL
  return categories;
}

/**
 * Get filtered and sorted products
 */
export async function getProducts(options: ProductFilterOptions = {}): Promise<SeedProduct[]> {
  const cacheKey = `wg:products:${JSON.stringify(options)}`;
  const cached = await getCache<SeedProduct[]>(cacheKey);
  if (cached) return cached;

  let results = [...initialProducts];

  // 1. Filter by category
  if (options.category && options.category !== 'all') {
    results = results.filter((p) => p.categorySlug === options.category);
  }

  // 2. Filter by color
  if (options.color) {
    results = results.filter((p) =>
      p.variants.some((v) => v.colorName.toLowerCase().includes(options.color!.toLowerCase()))
    );
  }

  // 3. Filter by size
  if (options.size) {
    results = results.filter((p) =>
      p.variants.some((v) => v.size.toLowerCase() === options.size!.toLowerCase())
    );
  }

  // 4. In Stock only
  if (options.inStockOnly) {
    results = results.filter((p) =>
      p.variants.some((v) => v.quantityAvailable > 0)
    );
  }

  // 5. Price range (converted from cents to dollars)
  if (options.minPrice !== undefined) {
    results = results.filter((p) => p.variants[0].priceCents >= options.minPrice! * 100);
  }
  if (options.maxPrice !== undefined) {
    results = results.filter((p) => p.variants[0].priceCents <= options.maxPrice! * 100);
  }

  // 6. Sorting
  if (options.sortBy) {
    switch (options.sortBy) {
      case 'price-asc':
        results.sort((a, b) => a.variants[0].priceCents - b.variants[0].priceCents);
        break;
      case 'price-desc':
        results.sort((a, b) => b.variants[0].priceCents - a.variants[0].priceCents);
        break;
      case 'newest':
      case 'featured':
      default:
        results.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }
  }

  await setCache(cacheKey, results, 900); // 15 mins TTL
  return results;
}

/**
 * Get single product by slug
 */
export async function getProductBySlug(slug: string): Promise<SeedProduct | null> {
  const cacheKey = `wg:product:${slug}`;
  const cached = await getCache<SeedProduct>(cacheKey);
  if (cached) return cached;

  const product = initialProducts.find((p) => p.slug === slug) || null;
  if (product) {
    await setCache(cacheKey, product, 3600);
  }
  return product;
}

/**
 * Get featured products for homepage showcase
 */
export async function getFeaturedProducts(): Promise<SeedProduct[]> {
  const cacheKey = 'wg:products:featured';
  const cached = await getCache<SeedProduct[]>(cacheKey);
  if (cached) return cached;

  const featured = initialProducts.filter((p) => p.isFeatured);
  await setCache(cacheKey, featured, 3600);
  return featured;
}

/**
 * Full-text fuzzy search across titles, descriptions, and terroir tags
 */
export async function searchProducts(query: string): Promise<SeedProduct[]> {
  if (!query || query.trim() === '') return [];
  const q = query.toLowerCase().trim();

  return initialProducts.filter((p) =>
    p.title.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.terroirOrigin.toLowerCase().includes(q) ||
    p.categoryName.toLowerCase().includes(q)
  );
}
