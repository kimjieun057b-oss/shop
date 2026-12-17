import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/seo/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: siteConfig.url,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    // TODO: 상품/카테고리 테이블이 생기면 DB에서 목록을 읽어와 아래처럼 추가합니다.
    // const products = await db.select().from(productsTable);
    // ...products.map((p) => ({
    //   url: `${siteConfig.url}/products/${p.id}`,
    //   lastModified: p.updatedAt,
    //   changeFrequency: "weekly" as const,
    //   priority: 0.8,
    // })),
  ];
}
