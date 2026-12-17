import type { MetadataRoute } from "next";

import productsData from "@/data/products.json";
import { siteConfig } from "@/lib/seo/site";

// TODO: D1 연동 후에는 productsData 대신 DB 조회 결과로 교체합니다.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const productEntries: MetadataRoute.Sitemap = productsData
    .filter((product) => product.status === "진열")
    .map((product) => ({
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
