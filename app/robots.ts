import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/seo/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: siteConfig.adminPath },
      { userAgent: "Yeti", allow: "/", disallow: siteConfig.adminPath },
      { userAgent: "GPTBot", allow: "/", disallow: siteConfig.adminPath },
      { userAgent: "ClaudeBot", allow: "/", disallow: siteConfig.adminPath },
      {
        userAgent: "Google-Extended",
        allow: "/",
        disallow: siteConfig.adminPath,
      },
      {
        userAgent: "Applebot-Extended",
        allow: "/",
        disallow: siteConfig.adminPath,
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
