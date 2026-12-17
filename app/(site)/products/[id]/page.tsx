import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import productsData from '@/data/products.json';
import { JsonLd } from '@/components/domain/seo/JsonLd';
import { buildBreadcrumbJsonLd, buildProductJsonLd } from '@/lib/seo/schema';
import { siteConfig } from '@/lib/seo/site';

import { ProductDetailClient } from './_components/ProductDetailClient';

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

function findVisibleProduct(id: string) {
  const product = productsData.find((item) => item.id === Number(id));
  if (!product || product.status !== '진열') return null;
  return product;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = findVisibleProduct(id);

  if (!product) {
    return { title: '상품을 찾을 수 없습니다' };
  }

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
  const product = findVisibleProduct(id);

  if (!product) {
    notFound();
  }

  const totalStock = product.options.reduce((sum, option) => sum + option.stock, 0);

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
      <ProductDetailClient product={product} />
    </main>
  );
}
