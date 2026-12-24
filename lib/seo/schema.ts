import type { SiteConfig } from "./site";

export function buildOrganizationJsonLd(siteConfig: SiteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    logo: siteConfig.faviconUrl || `${siteConfig.url}/favicon.ico`,
  };
}

export function buildWebsiteJsonLd(siteConfig: SiteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteConfig.url}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export type ProductJsonLdInput = {
  id: number;
  name: string;
  brand: string;
  categoryName: string;
  description: string;
  sku: string;
  price: number;
  discountPrice: number | null;
  thumbnailUrl: string;
  images: string[];
  totalStock: number;
  siteUrl: string;
};

export function buildProductJsonLd(product: ProductJsonLdInput) {
  const finalPrice = product.discountPrice ?? product.price;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: [product.thumbnailUrl, ...product.images],
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    category: product.categoryName,
    offers: {
      "@type": "Offer",
      url: `${product.siteUrl}/products/${product.id}`,
      priceCurrency: "KRW",
      price: finalPrice,
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

export type BreadcrumbItem = {
  name: string;
  url?: string;
};

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}
