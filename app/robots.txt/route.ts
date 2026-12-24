import { NextResponse } from "next/server";

import { ADMIN_PATH, getSiteConfig } from "@/lib/seo/site";

export const dynamic = "force-dynamic";

function buildAutoRobotsText(siteUrl: string, searchIndexable: boolean): string {
  if (!searchIndexable) {
    return `User-agent: *\nDisallow: /\n`;
  }

  const crawlers = ["*", "Yeti", "GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended"];
  const rules = crawlers
    .map((agent) => `User-agent: ${agent}\nAllow: /\nDisallow: ${ADMIN_PATH}`)
    .join("\n\n");

  return `${rules}\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

export async function GET() {
  const siteConfig = await getSiteConfig();

  const body =
    siteConfig.robotsMode === "custom" && siteConfig.robotsCustomText.trim()
      ? siteConfig.robotsCustomText
      : buildAutoRobotsText(siteConfig.url, siteConfig.searchIndexable);

  return new NextResponse(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
