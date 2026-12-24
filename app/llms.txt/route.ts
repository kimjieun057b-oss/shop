import { NextResponse } from "next/server";

import { getSiteConfig } from "@/lib/seo/site";

export const dynamic = "force-dynamic";

// AEO/GEO(생성형 엔진 최적화)를 위한 llms.txt — AI 크롤러가 사이트 구조를 파악하는 용도
export async function GET() {
  const siteConfig = await getSiteConfig();

  const body =
    siteConfig.llmsMode === "custom" && siteConfig.llmsCustomText.trim()
      ? siteConfig.llmsCustomText
      : `# ${siteConfig.name}

> ${siteConfig.description}

${siteConfig.name}은(는) 온라인 쇼핑몰입니다.

## 페이지

- [홈](${siteConfig.url}): 메인 페이지
- 상품 상세: ${siteConfig.url}/products/{상품ID} (전체 목록은 /sitemap.xml 참고)
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
