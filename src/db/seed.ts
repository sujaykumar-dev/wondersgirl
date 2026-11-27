export interface SeedVariant {
  id: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceCents: number;
  compareAtPriceCents?: number;
  quantityAvailable: number;
  imageUrl: string;
  secondaryImageUrl?: string;
}

export interface SeedProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  categorySlug: 'silk' | 'knitwear' | 'apothecary' | 'home';
  categoryName: string;
  terroirOrigin: string;
  fabricDetails: string;
  modelMeasurements?: string;
  careGuide: string;
  badge?: string;
  isFeatured: boolean;
  isPublished: boolean;
  variants: SeedVariant[];
}

export const initialCategories = [
  {
    id: 'cat-silk',
    slug: 'silk',
    name: 'Organic Peace Silk',
    description: 'Cruelty-free Ahimsa peace silks hand-spun in ethical micro-cooperatives and botanical sun-dyed.',
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cat-knitwear',
    slug: 'knitwear',
    name: 'Conscious Knitwear',
    description: 'Regenerative Andean alpaca and ethical mongolian cashmere spun for enduring tactile grace.',
    imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cat-apothecary',
    slug: 'apothecary',
    name: 'Botanical Apothecary',
    description: 'Cold-pressed solar infusions, French floral hydrosols, and therapeutic bath soaks.',
    imageUrl: 'https://images.unsplash.com/photo-1608248597359-0a6316fa7439?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'cat-home',
    slug: 'home',
    name: 'Sanctuary Living',
    description: 'Natural Belgian linen bedding, botanical scented drawer sachets, and morning meditation accents.',
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
  },
];

export const initialProducts: SeedProduct[] = [
  // 1. Riviera Peace Silk Robe
  {
    id: 'wg-prod-01',
    slug: 'riviera-peace-silk-robe',
    title: 'Riviera Peace Silk Kimono Robe',
    description: 'A diaphanous lounging robe crafted from 22-momme certified organic peace silk. Finished with traditional French seams, relaxed dropped shoulders, and a wide botanical sash.',
    categorySlug: 'silk',
    categoryName: 'Organic Peace Silk',
    terroirOrigin: 'Wild Forest Silk · Provence',
    fabricDetails: '100% GOTS Certified Organic Ahimsa Peace Silk (22-momme). Hand-dyed using living French lavender and wild indigo leaves. Free of formaldehyde and azo dyes.',
    modelMeasurements: "Model Clara is 5'9\" (175cm), bust 33\", waist 24\", hips 35\" and wears size S.",
    careGuide: 'Hand wash gently in lukewarm water with botanical pH-neutral silk wash. Lay flat on raw unbleached linen towel in shade. Cool iron on reverse while slightly damp.',
    badge: 'Limited Harvest',
    isFeatured: true,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-01-xs-sage',
        sku: 'WG-RIV-SAGE-XS',
        colorName: 'Wild Sage',
        colorHex: '#4E604A',
        size: 'XS',
        priceCents: 24800,
        quantityAvailable: 12,
        imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
        secondaryImageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-01-s-sage',
        sku: 'WG-RIV-SAGE-S',
        colorName: 'Wild Sage',
        colorHex: '#4E604A',
        size: 'S',
        priceCents: 24800,
        quantityAvailable: 18,
        imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
        secondaryImageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-01-m-sand',
        sku: 'WG-RIV-SAND-M',
        colorName: 'Raw Sand',
        colorHex: '#E8E1D5',
        size: 'M',
        priceCents: 24800,
        quantityAvailable: 14,
        imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-01-l-clay',
        sku: 'WG-RIV-CLAY-L',
        colorName: 'Terracotta Clay',
        colorHex: '#A6634E',
        size: 'L',
        priceCents: 24800,
        quantityAvailable: 6,
        imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 2. Highland Brushed Alpaca Cardigan
  {
    id: 'wg-prod-02',
    slug: 'highland-brushed-alpaca-cardigan',
    title: 'Highland Brushed Alpaca Cardigan',
    description: 'An enveloping cocoon cardigan spun from cloud-soft Peruvian baby alpaca. Substantial horn buttons carved sustainably, ribbed cuffs, and generous patch pockets for morning warmth.',
    categorySlug: 'knitwear',
    categoryName: 'Conscious Knitwear',
    terroirOrigin: 'Regenerative Alpaca · Andes Highlands',
    fabricDetails: '70% Cruelty-Free Baby Alpaca, 23% Organic Highland Wool, 7% Recycled Polyamide core for lifetime elasticity. Ethically sheared by indigenous Quechua herders.',
    modelMeasurements: "Model Eleanor is 5'10\" (178cm) and wears size M for an oversized sanctuary drape.",
    careGuide: 'Dry clean with eco-friendly hydro-carbon solvent or gentle hand wash in cold water with wool care balm. Never wring. Dry flat.',
    badge: 'Bestseller',
    isFeatured: true,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-02-s-noir',
        sku: 'WG-ALP-NOIR-S',
        colorName: 'Forest Noir',
        colorHex: '#2D332D',
        size: 'S',
        priceCents: 31000,
        quantityAvailable: 9,
        imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-02-m-clay',
        sku: 'WG-ALP-CLAY-M',
        colorName: 'Warm Clay',
        colorHex: '#D1846E',
        size: 'M',
        priceCents: 31000,
        quantityAvailable: 15,
        imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-02-l-sage',
        sku: 'WG-ALP-SAGE-L',
        colorName: 'Pale Sage',
        colorHex: '#809B7A',
        size: 'L',
        priceCents: 31000,
        quantityAvailable: 4,
        imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 3. Botanical Calendula Body Elixir
  {
    id: 'wg-prod-03',
    slug: 'botanical-calendula-body-elixir',
    title: 'Botanical Calendula Body Elixir (100ml)',
    description: 'Sun-steeped organic calendula petals infused into cold-pressed Sicilian jojoba and Provence sweet almond oils. Rapidly absorbs leaving a luminous velvet satin veil.',
    categorySlug: 'apothecary',
    categoryName: 'Botanical Apothecary',
    terroirOrigin: 'Solar-Infused Calendula · Grasse',
    fabricDetails: '100% Wild-Crafted Botanical Oils. Vegan, Cold-Pressed, Organic Certified, Zero Petroleum or Synthetic Emulsifiers.',
    careGuide: 'Store in a cool sanctuary away from direct sunlight. Use within 12 months of unsealing.',
    badge: 'Cold-Pressed',
    isFeatured: true,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-03-100ml',
        sku: 'WG-APO-CAL-100',
        colorName: 'Golden Amber',
        colorHex: '#C6923C',
        size: '100ml',
        priceCents: 8600,
        quantityAvailable: 35,
        imageUrl: 'https://images.unsplash.com/photo-1608248597359-0a6316fa7439?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 4. Nocturne Silk Slip Dress
  {
    id: 'wg-prod-04',
    slug: 'nocturne-silk-slip-dress',
    title: 'Nocturne Silk Slip Dress',
    description: 'Bias-cut from heavy 25-momme sandwashed mulberry peace silk that flows along the natural curves of the body. Features delicate adjustable spaghetti straps and low scooped back.',
    categorySlug: 'silk',
    categoryName: 'Organic Peace Silk',
    terroirOrigin: 'Mulberry Peace Silk · Como',
    fabricDetails: '100% GOTS Certified Organic Ahimsa Mulberry Silk (25-momme sandwashed finish).',
    modelMeasurements: "Model Priya is 5'8\" (173cm) and wears size XS.",
    careGuide: 'Gentle hand wash cold or green eco-dry clean. Iron on reverse setting.',
    badge: 'New Harvest',
    isFeatured: true,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-04-xs-noir',
        sku: 'WG-SLIP-NOIR-XS',
        colorName: 'Obsidian Noir',
        colorHex: '#121613',
        size: 'XS',
        priceCents: 19800,
        quantityAvailable: 8,
        imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-04-s-sage',
        sku: 'WG-SLIP-SAGE-S',
        colorName: 'Wild Sage',
        colorHex: '#4E604A',
        size: 'S',
        priceCents: 19800,
        quantityAvailable: 12,
        imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-04-m-sand',
        sku: 'WG-SLIP-SAND-M',
        colorName: 'Warm Sand',
        colorHex: '#F4EFE6',
        size: 'M',
        priceCents: 19800,
        quantityAvailable: 10,
        imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 5. Provence Lavender Night Serum
  {
    id: 'wg-prod-05',
    slug: 'provence-lavender-night-serum',
    title: 'Provence Lavender Cellular Night Serum (50ml)',
    description: 'Bio-fermented lavender hydrosol paired with cold-pressed rosehip seed oil and plant squalane. Restores the cutaneous lipid barrier overnight.',
    categorySlug: 'apothecary',
    categoryName: 'Botanical Apothecary',
    terroirOrigin: 'High-Altitude Lavender · Valensole',
    fabricDetails: '100% Certified Organic Ecocert Certified. Zero fragrance, essential oil distillation fraction under 0.5% for hyper-sensitive skin.',
    careGuide: 'Keep capped in dark cool place.',
    badge: 'Artisanal Batch',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-05-50ml',
        sku: 'WG-APO-LAV-50',
        colorName: 'Lavender Violet',
        colorHex: '#6B7269',
        size: '50ml',
        priceCents: 9400,
        quantityAvailable: 22,
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 6. Belgian Washed Linen Throw
  {
    id: 'wg-prod-06',
    slug: 'belgian-washed-linen-throw',
    title: 'Belgian Stonewashed Linen Throw Blanket',
    description: 'Heavyweight 380gsm pure flax linen loomed in Flanders. Stonewashed with river pumice stones for an unbeatably soft tactile drape.',
    categorySlug: 'home',
    categoryName: 'Sanctuary Living',
    terroirOrigin: 'Flanders Flax · Belgium',
    fabricDetails: '100% European Flax Certified Belgian Linen. Oeko-Tex Standard 100 Class 1.',
    careGuide: 'Machine wash warm on gentle cycle. Tumble dry low to enhance natural linen crumple texture.',
    badge: 'Heirloom Quality',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-06-natural',
        sku: 'WG-HOM-THRW-NAT',
        colorName: 'Natural Flax',
        colorHex: '#E8E1D5',
        size: '150x200cm',
        priceCents: 16500,
        quantityAvailable: 18,
        imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-06-sage',
        sku: 'WG-HOM-THRW-SAGE',
        colorName: 'Muted Sage',
        colorHex: '#4E604A',
        size: '150x200cm',
        priceCents: 16500,
        quantityAvailable: 12,
        imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 7. Cashmere Ribbed Mockneck Sweater
  {
    id: 'wg-prod-07',
    slug: 'cashmere-ribbed-mockneck-sweater',
    title: 'Regenerative Cashmere Mockneck Sweater',
    description: 'Spun from grade-A white Mongolian cashmere sustainably combed from free-roaming nomadic herds. Features a sculptural half-cardigan stitch.',
    categorySlug: 'knitwear',
    categoryName: 'Conscious Knitwear',
    terroirOrigin: 'Alashan Cashmere · Inner Mongolia',
    fabricDetails: '100% Sustainable Cashmere (15.2 micron diameter, 38mm staple length). Certified SFA (Sustainable Fibre Alliance).',
    modelMeasurements: "Model Clara wears size S.",
    careGuide: 'Hand wash with mild cashmere shampoo. Dry flat on mesh rack.',
    badge: 'Pure Luxury',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-07-s-sand',
        sku: 'WG-CSH-SAND-S',
        colorName: 'Oatmeal Sand',
        colorHex: '#F4EFE6',
        size: 'S',
        priceCents: 38000,
        quantityAvailable: 7,
        imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-07-m-sand',
        sku: 'WG-CSH-SAND-M',
        colorName: 'Oatmeal Sand',
        colorHex: '#F4EFE6',
        size: 'M',
        priceCents: 38000,
        quantityAvailable: 11,
        imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 8. Botanical Silk Camisole Top
  {
    id: 'wg-prod-08',
    slug: 'botanical-silk-camisole-top',
    title: 'Aura Bias-Cut Silk Camisole',
    description: 'A minimalist silk camisole designed to be worn against bare skin as an everyday grounding layer or paired with tailored linen trousers.',
    categorySlug: 'silk',
    categoryName: 'Organic Peace Silk',
    terroirOrigin: 'Mulberry Peace Silk · Como',
    fabricDetails: '100% GOTS Certified Peace Silk.',
    careGuide: 'Hand wash cold.',
    badge: 'Wardrobe Staple',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-08-s-clay',
        sku: 'WG-CAM-CLAY-S',
        colorName: 'Rose Clay',
        colorHex: '#A6634E',
        size: 'S',
        priceCents: 12000,
        quantityAvailable: 20,
        imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-08-m-clay',
        sku: 'WG-CAM-CLAY-M',
        colorName: 'Rose Clay',
        colorHex: '#A6634E',
        size: 'M',
        priceCents: 12000,
        quantityAvailable: 15,
        imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 9. Rose Damascena Hydrosol Mist
  {
    id: 'wg-prod-09',
    slug: 'rose-damascena-hydrosol-mist',
    title: 'Rose Damascena Distillate Mist (120ml)',
    description: 'Pure copper-distilled floral water captured during dawn bloom harvests in the Valley of Roses. Tones, calms inflammation, and elevates sensory state.',
    categorySlug: 'apothecary',
    categoryName: 'Botanical Apothecary',
    terroirOrigin: 'Valley of Roses · Kazanlak',
    fabricDetails: '100% Pure Organic Steam Distillate. Zero alcohol, preservatives, or added perfume.',
    careGuide: 'Keep chilled in refrigerator for an awakening morning mist.',
    badge: 'Single Origin',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-09-120ml',
        sku: 'WG-APO-ROSE-120',
        colorName: 'Blush Rose',
        colorHex: '#D1846E',
        size: '120ml',
        priceCents: 6800,
        quantityAvailable: 40,
        imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 10. Organic Silk Pillowcase
  {
    id: 'wg-prod-10',
    slug: 'organic-silk-pillowcase',
    title: 'Botanical Peace Silk Pillowcase (Standard)',
    description: 'Hypoallergenic 25-momme peace silk envelope pillowcase that protects hair cuticles from nocturnal breakage and skin from sleep creasing.',
    categorySlug: 'home',
    categoryName: 'Sanctuary Living',
    terroirOrigin: 'Peace Silk · Como',
    fabricDetails: '100% GOTS Certified Organic Mulberry Peace Silk. Envelope closure with no metal zippers.',
    careGuide: 'Hand wash or delicate machine wash inside protective mesh bag. Iron on silk setting.',
    badge: 'Restorative Sleep',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-10-champagne',
        sku: 'WG-HOM-PIL-CHAMP',
        colorName: 'Champagne Sand',
        colorHex: '#F4EFE6',
        size: '50x75cm',
        priceCents: 9800,
        quantityAvailable: 25,
        imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1200&q=85',
      },
      {
        id: 'wg-var-10-sage',
        sku: 'WG-HOM-PIL-SAGE',
        colorName: 'Pale Sage',
        colorHex: '#809B7A',
        size: '50x75cm',
        priceCents: 9800,
        quantityAvailable: 19,
        imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 11. Alpaca Oversized Blanket Scarf
  {
    id: 'wg-prod-11',
    slug: 'alpaca-oversized-blanket-scarf',
    title: 'Highland Brushed Alpaca Travel Wrap',
    description: 'An oversized fringed wrap blanket loomed from featherweight brushed alpaca fibers. Generous 220cm length for traveling and serene evening warmth.',
    categorySlug: 'knitwear',
    categoryName: 'Conscious Knitwear',
    terroirOrigin: 'Andean Co-Op · Peru',
    fabricDetails: '80% Baby Alpaca, 20% Organic Wool.',
    careGuide: 'Spot clean and air in morning mountain air. Dry clean when necessary.',
    badge: 'Travel Essential',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-11-clay',
        sku: 'WG-WRP-CLAY-OS',
        colorName: 'Terracotta',
        colorHex: '#A6634E',
        size: 'One Size',
        priceCents: 18500,
        quantityAvailable: 16,
        imageUrl: 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },

  // 12. Lavender & Cedar Botanical Scent Sachet (Set of 3)
  {
    id: 'wg-prod-12',
    slug: 'lavender-cedar-botanical-sachet-set',
    title: 'Sanctuary Wardrobe Scent Sachets (Set of 3)',
    description: 'Raw linen pouches filled with wild Provence lavender flowers and Atlas cedar shavings. Naturally protects precious silks and knitwear from moths.',
    categorySlug: 'home',
    categoryName: 'Sanctuary Living',
    terroirOrigin: 'Valensole & Atlas Mountains',
    fabricDetails: 'Organic Linen, Wild Lavender, Atlas Mountain Cedarwood.',
    careGuide: 'Gently squeeze pouches every few weeks to release essential aromatic oils.',
    badge: 'Garment Care',
    isFeatured: false,
    isPublished: true,
    variants: [
      {
        id: 'wg-var-12-set',
        sku: 'WG-HOM-SACH-3',
        colorName: 'Raw Linen',
        colorHex: '#E8E1D5',
        size: 'Set of 3',
        priceCents: 3800,
        quantityAvailable: 50,
        imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=85',
      },
    ],
  },
];
