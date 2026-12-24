import { getStoreSettings } from '@/lib/db/settings';

const ADMIN_PATH = '/operate-admin';

export type SiteConfig = {
  name: string;
  description: string;
  url: string;
  ogImage: string;
  faviconUrl: string;
  metaKeywords: string[];
  locale: string;
  adminPath: string;
  searchIndexable: boolean;
  robotsMode: 'auto' | 'custom';
  robotsCustomText: string;
  llmsMode: 'auto' | 'custom';
  llmsCustomText: string;
};

// 관리자 환경설정(SEO 탭)에서 D1에 저장한 값을 읽어 실제 메타데이터/robots.txt/sitemap.xml/llms.txt에 반영한다.
// 저장된 값이 없으면(최초 설치 등) .env 기본값으로 대체한다.
async function getSiteConfig(): Promise<SiteConfig> {
  const settings = await getStoreSettings();

  const fallbackUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.example.com';
  const fallbackName = process.env.NEXT_PUBLIC_SITE_NAME ?? '쇼핑몰';

  return {
    name: settings.seoSiteName || fallbackName,
    description: settings.seoSiteDescription || '쇼핑몰 설명을 입력하세요.',
    url: (settings.seoSiteUrl || fallbackUrl).replace(/\/$/, ''),
    ogImage: settings.seoOgImagePath || '/og-image.png',
    faviconUrl: settings.seoFaviconUrl,
    metaKeywords: settings.seoMetaKeywords
      ? settings.seoMetaKeywords.split(',').map((keyword) => keyword.trim()).filter(Boolean)
      : [],
    locale: 'ko_KR',
    adminPath: ADMIN_PATH,
    searchIndexable: settings.seoSearchIndexable,
    robotsMode: settings.seoRobotsMode,
    robotsCustomText: settings.seoRobotsCustomText,
    llmsMode: settings.seoLlmsMode,
    llmsCustomText: settings.seoLlmsCustomText,
  };
}

export { ADMIN_PATH, getSiteConfig };
