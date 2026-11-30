import { SeedProduct } from '@/db/seed';
import { getApprovedStorefrontProducts } from './marketplaceStore';

// Dimension categories for our 32-dimensional semantic vector space
const SEMANTIC_CONCEPTS: Array<{ key: string; weight: number; keywords: string[] }> = [
  // Categories & Silhouettes (0-7)
  { key: 'silk_drapes', weight: 1.0, keywords: ['silk', 'robe', 'slip', 'dress', 'saree', 'kurta', 'tunic', 'drape', 'mulberry', 'ahimsa'] },
  { key: 'knitwear_sweaters', weight: 1.0, keywords: ['knit', 'cardigan', 'sweater', 'pullover', 'wool', 'cashmere', 'ribbed', 'knitwear', 'warm'] },
  { key: 'botanical_apothecary', weight: 1.0, keywords: ['skincare', 'oil', 'mist', 'serum', 'calendula', 'jasmine', 'glow', 'hydrosol', 'face', 'beauty'] },
  { key: 'home_living', weight: 1.0, keywords: ['home', 'living', 'linen', 'bedsheet', 'pillowcase', 'duvet', 'cushion', 'bedding', 'room'] },
  { key: 'festive_evening', weight: 0.9, keywords: ['festive', 'evening', 'party', 'gala', 'occasion', 'wedding', 'luxe', 'elegance', 'opulent'] },
  { key: 'cozy_loungewear', weight: 0.9, keywords: ['lounge', 'relax', 'cozy', 'casual', 'everyday', 'comfort', 'soft', 'leisure', 'sleep'] },
  { key: 'minimal_quiet_luxury', weight: 0.8, keywords: ['minimal', 'classic', 'timeless', 'understated', 'bespoke', 'tailored', 'clean', 'pure'] },
  { key: 'gifting_accessories', weight: 0.8, keywords: ['gift', 'scarf', 'shawl', 'pouch', 'sachet', 'scent', 'accessory', 'wrap', 'under'] },

  // Color & Palette Dimensions (8-15)
  { key: 'color_sage_green', weight: 0.8, keywords: ['sage', 'green', 'olive', 'forest', 'botanical', 'herbal', 'emerald'] },
  { key: 'color_sand_neutral', weight: 0.8, keywords: ['sand', 'beige', 'neutral', 'tan', 'oatmeal', 'creme', 'ivory', 'natural'] },
  { key: 'color_noir_black', weight: 0.8, keywords: ['noir', 'black', 'dark', 'midnight', 'obsidian', 'ebony'] },
  { key: 'color_clay_terracotta', weight: 0.8, keywords: ['clay', 'terracotta', 'rust', 'earth', 'warm brown', 'spice', 'cinnamon'] },
  { key: 'color_amber_ochre', weight: 0.8, keywords: ['amber', 'ochre', 'gold', 'yellow', 'honey', 'sun', 'calendula', 'mustard'] },
  { key: 'color_rose_blush', weight: 0.8, keywords: ['rose', 'blush', 'pink', 'petal', 'floral', 'coral', 'crimson', 'red'] },
  { key: 'color_white_cream', weight: 0.8, keywords: ['white', 'pure white', 'pearl', 'raw', 'unbleached', 'chalk'] },
  { key: 'color_blue_slate', weight: 0.8, keywords: ['blue', 'slate', 'indigo', 'sky', 'ocean', 'navy', 'denim'] },

  // Fabric & Artisanal Origin (16-23)
  { key: 'material_pure_silk', weight: 1.0, keywords: ['pure silk', 'mulberry', 'gloss', 'shine', 'charmeuse', 'satin', 'momme'] },
  { key: 'material_merino_cashmere', weight: 1.0, keywords: ['merino', 'cashmere', 'lambswool', 'virgin wool', 'fleecy', 'alpaca'] },
  { key: 'material_natural_linen', weight: 1.0, keywords: ['linen', 'flax', 'breathable', 'slub', 'crisp', 'textured'] },
  { key: 'material_cold_pressed_oils', weight: 1.0, keywords: ['cold pressed', 'jojoba', 'rosehip', 'argan', 'plant extract', 'essential oil'] },
  { key: 'terroir_bengaluru_mysore', weight: 0.7, keywords: ['bengaluru', 'mysore', 'karnataka', 'south india', 'mulberry silk'] },
  { key: 'terroir_kashmir_himalayas', weight: 0.7, keywords: ['kashmir', 'himalayas', 'highlands', 'mountain', 'northern wool'] },
  { key: 'terroir_jaipur_rajasthan', weight: 0.7, keywords: ['jaipur', 'rajasthan', 'block print', 'handloom', 'desert craft'] },
  { key: 'terroir_provence_coastal', weight: 0.7, keywords: ['provence', 'coastal', 'french seam', 'riviera', 'mediterranean'] },

  // Price & Intent Attributes (24-31)
  { key: 'intent_value_under_2999', weight: 0.8, keywords: ['budget', 'affordable', 'under 2999', 'under 3000', 'value', 'entry', 'under 1500', 'under 2000'] },
  { key: 'intent_premium_investment', weight: 0.8, keywords: ['premium', 'couture', 'heirloom', 'collector', 'luxury', 'investment', 'above 4000', 'above 5000'] },
  { key: 'intent_summer_cooling', weight: 0.8, keywords: ['summer', 'breeze', 'light', 'airy', 'humid', 'tropical', 'monsoon'] },
  { key: 'intent_winter_layering', weight: 0.8, keywords: ['winter', 'cold', 'insulating', 'layer', 'autumn', 'snug'] },
  { key: 'intent_skincare_routine', weight: 0.9, keywords: ['skin', 'face', 'routine', 'hydration', 'anti-aging', 'barrier', 'moisture', 'dewy'] },
  { key: 'intent_fashion_styling', weight: 0.9, keywords: ['styling', 'chic', 'runway', 'ootd', 'fashion', 'trend', 'wardrobe'] },
  { key: 'intent_wellness_calm', weight: 0.7, keywords: ['wellness', 'aromatherapy', 'holistic', 'calming', 'relaxing', 'serene'] },
  { key: 'intent_artisan_handcrafted', weight: 0.9, keywords: ['artisan', 'handcrafted', 'handwoven', 'traditional', 'heritage', 'handloom'] },
];

/**
 * Compute vector embedding for text or product
 */
export function computeEmbeddingVector(text: string): number[] {
  const normalized = text.toLowerCase();
  const vector: number[] = new Array(SEMANTIC_CONCEPTS.length).fill(0);

  for (let i = 0; i < SEMANTIC_CONCEPTS.length; i++) {
    const concept = SEMANTIC_CONCEPTS[i];
    let hits = 0;
    for (const kw of concept.keywords) {
      if (normalized.includes(kw)) {
        hits += 1;
      }
    }
    if (hits > 0) {
      vector[i] = Math.min(1.0, hits * 0.4) * concept.weight;
    }
  }

  // Normalize vector to unit length (L2 norm)
  const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (norm > 0) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] /= norm;
    }
  }

  return vector;
}

/**
 * Compute cosine similarity between two unit vectors: dot product
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dot = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
  }
  return Math.max(0, Math.min(1, dot));
}

export interface ProductVectorProfile {
  product: SeedProduct;
  vector: number[];
  textCorpus: string;
}

// In-memory vector cache
let _cachedProductProfiles: ProductVectorProfile[] | null = null;

export function getProductProfiles(): ProductVectorProfile[] {
  const products = getApprovedStorefrontProducts();
  if (_cachedProductProfiles && _cachedProductProfiles.length === products.length) {
    return _cachedProductProfiles;
  }

  _cachedProductProfiles = products.map((prod) => {
    const colorNames = prod.variants.map((v) => v.colorName).join(' ');
    const priceRange = prod.variants.some((v) => v.priceCents < 299900)
      ? 'under 2999 affordable value'
      : 'premium luxury investment';

    const textCorpus = [
      prod.title,
      prod.description,
      prod.categoryName,
      prod.categorySlug,
      prod.terroirOrigin,
      prod.fabricDetails,
      prod.badge || '',
      colorNames,
      priceRange,
    ]
      .join(' ')
      .toLowerCase();

    const vector = computeEmbeddingVector(textCorpus);
    return {
      product: prod,
      vector,
      textCorpus,
    };
  });

  return _cachedProductProfiles;
}

export interface HybridSearchResult {
  exactMatches: Array<{
    product: SeedProduct;
    relevance: number;
    matchReason?: string;
  }>;
  recommendedSimilar: Array<{
    product: SeedProduct;
    similarity: number;
    matchReason: string;
  }>;
  query: string;
  isVectorRecommended: boolean;
}

/**
 * Run hybrid exact + vector semantic search over product catalog
 */
export function searchProductsHybrid(query: string): HybridSearchResult {
  const cleanQuery = query.trim().toLowerCase();
  const profiles = getProductProfiles();

  if (!cleanQuery) {
    // Return top featured products
    const featured = profiles
      .filter((p) => p.product.isFeatured)
      .slice(0, 6)
      .map((p) => ({
        product: p.product,
        relevance: 1.0,
      }));

    return {
      exactMatches: featured,
      recommendedSimilar: [],
      query: '',
      isVectorRecommended: false,
    };
  }

  const queryTerms = cleanQuery.split(/\s+/).filter(Boolean);
  const queryVector = computeEmbeddingVector(cleanQuery);

  const exactHits: Array<{ product: SeedProduct; relevance: number; matchReason?: string }> = [];
  const candidateList: Array<{ profile: ProductVectorProfile; exactHit: boolean }> = [];

  for (const item of profiles) {
    const titleLower = item.product.title.toLowerCase();
    const descLower = item.product.description.toLowerCase();
    const catLower = item.product.categoryName.toLowerCase();
    const colorLower = item.product.variants
      .map((v) => v.colorName.toLowerCase())
      .join(' ');

    let score = 0;
    let reason = '';

    // Direct multi-term scoring
    if (titleLower.includes(cleanQuery)) {
      score += 5.0;
      reason = 'Direct Title Match';
    } else {
      let matchedTerms = 0;
      for (const term of queryTerms) {
        if (titleLower.includes(term)) {
          matchedTerms += 1;
          score += 2.0;
        } else if (catLower.includes(term)) {
          matchedTerms += 1;
          score += 1.5;
        } else if (colorLower.includes(term)) {
          matchedTerms += 1;
          score += 1.2;
        } else if (descLower.includes(term)) {
          matchedTerms += 1;
          score += 0.8;
        }
      }

      if (matchedTerms === queryTerms.length && queryTerms.length > 0) {
        reason = 'All Terms Match';
      } else if (score >= 1.5) {
        reason = 'Partial Keyword Match';
      }
    }

    if (score >= 1.5) {
      exactHits.push({ product: item.product, relevance: score, matchReason: reason });
      candidateList.push({ profile: item, exactHit: true });
    } else {
      candidateList.push({ profile: item, exactHit: false });
    }
  }

  // Sort exact hits descending by relevance
  exactHits.sort((a, b) => b.relevance - a.relevance);

  // If exact matches are limited (<= 2), activate Vector Similarity Search
  const recommendedSimilar: Array<{
    product: SeedProduct;
    similarity: number;
    matchReason: string;
  }> = [];

  const shouldRecommend = exactHits.length <= 2;

  if (shouldRecommend) {
    const exactIds = new Set(exactHits.map((h) => h.product.id));

    // Calculate cosine similarity for all un-matched items
    const scoredCandidates: Array<{
      product: SeedProduct;
      similarity: number;
      matchReason: string;
    }> = [];

    for (const item of candidateList) {
      if (exactIds.has(item.profile.product.id)) continue;

      const sim = cosineSimilarity(queryVector, item.profile.vector);
      if (sim > 0.15) {
        // Generate authentic explanation
        let explanation = `${Math.round(sim * 100)}% Vector Match`;
        if (item.profile.product.categorySlug === 'silk') {
          explanation += ' · Similar Pure Silk & Flowing Drape';
        } else if (item.profile.product.categorySlug === 'knitwear') {
          explanation += ' · Similar Soft Knitwear & Cozy Layering';
        } else if (item.profile.product.categorySlug === 'apothecary') {
          explanation += ' · Similar Botanical Skincare Essence';
        } else if (item.profile.product.categorySlug === 'home') {
          explanation += ' · Similar Natural Linen & Living Harmony';
        } else {
          explanation += ' · Complementary Handcrafted Aesthetic';
        }

        scoredCandidates.push({
          product: item.profile.product,
          similarity: sim,
          matchReason: explanation,
        });
      }
    }

    scoredCandidates.sort((a, b) => b.similarity - a.similarity);

    // Pick top 4 recommendations
    recommendedSimilar.push(...scoredCandidates.slice(0, 4));
  }

  return {
    exactMatches: exactHits.slice(0, 8),
    recommendedSimilar,
    query: cleanQuery,
    isVectorRecommended: shouldRecommend && recommendedSimilar.length > 0,
  };
}
