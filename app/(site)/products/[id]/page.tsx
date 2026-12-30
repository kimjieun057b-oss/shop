import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/domain/seo/JsonLd';
import { getSessionUser } from '@/lib/auth/session';
import { getVisibleProductById } from '@/lib/db/products';
import { recordProductView } from '@/lib/db/recent-views';
import { getReviewableOrderItemsForProduct, getReviewsForProduct } from '@/lib/db/reviews';
import { isProductWishlisted } from '@/lib/db/wishlist';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '@/lib/seo/schema';
import { getSiteConfig } from '@/lib/seo/site';

import { ProductDetailClient } from './_components/ProductDetailClient';
import { ProductReviews } from './_components/ProductReviews';

export const dynamic = 'force-dynamic';

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getVisibleProductById(Number(id));

  if (!product) {
    return { title: '상품을 찾을 수 없습니다' };
  }

  const siteConfig = await getSiteConfig();
  const canonicalUrl = `${siteConfig.url}/products/${product.id}`;

  return {
    title: product.name,
    description: product.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title: product.name,
      description: product.description,
      images: [{ url: product.thumbnailUrl }],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getVisibleProductById(Number(id));

  if (!product) {
    notFound();
  }

  const totalStock = product.options.reduce((sum, option) => sum + option.stock, 0);
  const siteConfig = await getSiteConfig();

  const sessionUser = await getSessionUser();
  const [reviews, reviewableOrderItems, isWishlisted] = await Promise.all([
    getReviewsForProduct(product.id),
    sessionUser ? getReviewableOrderItemsForProduct(sessionUser.id, product.id) : Promise.resolve([]),
    sessionUser ? isProductWishlisted(sessionUser.id, product.id) : Promise.resolve(false),
  ]);

  if (sessionUser) {
    await recordProductView(sessionUser.id, product.id);
  }

  const productJsonLd = buildProductJsonLd({
    id: product.id,
    name: product.name,
    brand: product.brand,
    categoryName: product.categoryName,
    description: product.description,
    sku: product.sku,
    price: product.price,
    discountPrice: product.discountPrice,
    thumbnailUrl: product.thumbnailUrl,
    images: product.images,
    totalStock,
    siteUrl: siteConfig.url,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: '홈', url: siteConfig.url },
    { name: product.categoryName },
    { name: product.name },
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <ProductDetailClient
        product={product}
        initialWishlisted={isWishlisted}
        isLoggedIn={sessionUser != null}
      />
      <ProductReviews
        productId={product.id}
        reviews={reviews}
        reviewableOrderItems={reviewableOrderItems}
        isLoggedIn={sessionUser != null}
      />
    </main>
  );
}
