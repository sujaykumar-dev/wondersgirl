import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getProductBySlug, getProducts } from '../../../lib/catalog';
import { ProductDetailClient } from '../../../components/pdp/ProductDetailClient';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found | Wonders Girl',
    };
  }

  const primaryImage = product.variants[0]?.imageUrl || '';

  return {
    title: `${product.title} | Wonders Girl`,
    description: product.description,
    openGraph: {
      title: `${product.title} | Wonders Girl`,
      description: product.description,
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  // Fetch 3 related products from the same category
  const allInCategory = await getProducts({ category: product.categorySlug });
  const relatedProducts = allInCategory
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return <ProductDetailClient product={product} relatedProducts={relatedProducts} />;
}
