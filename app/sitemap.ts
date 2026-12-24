import type { MetadataRoute } from "next";

import { getVisibleProductsForSitemap } from "@/lib/db/products";
import { getSiteConfig } from "@/lib/seo/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const siteConfig = await getSiteConfig();
  const products = await getVisibleProductsForSitemap();
  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteConfig.url}/products/${product.id}`,
    lastModified: new Date(product.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: siteConfig.url,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    ...productEntries,
  ];
}
