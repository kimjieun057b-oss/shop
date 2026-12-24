import type { Metadata } from "next";
import "./globals.css";

import { JsonLd } from "@/components/domain/seo/JsonLd";
import { buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/seo/schema";
import { getSiteConfig } from "@/lib/seo/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await getSiteConfig();

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: siteConfig.name,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    keywords: siteConfig.metaKeywords.length > 0 ? siteConfig.metaKeywords : undefined,
    icons: siteConfig.faviconUrl ? { icon: siteConfig.faviconUrl } : undefined,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: siteConfig.url,
      siteName: siteConfig.name,
      title: siteConfig.name,
      description: siteConfig.description,
      images: [{ url: siteConfig.ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: siteConfig.description,
    },
    robots: {
      index: siteConfig.searchIndexable,
      follow: siteConfig.searchIndexable,
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const siteConfig = await getSiteConfig();

  return (
    <html lang="ko">
      <body>
        <JsonLd data={buildOrganizationJsonLd(siteConfig)} />
        <JsonLd data={buildWebsiteJsonLd(siteConfig)} />
        {children}
      </body>
    </html>
  );
}
