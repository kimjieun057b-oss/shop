import { getDb } from '@/lib/cloudflare';

type StoreSettingsRow = {
  store_name: string;
  owner_name: string;
  business_no: string;
  mail_order_business_no: string;
  cs_phone: string;
  cs_hours: string;
  cs_email: string;
  shipping_base_fee: number;
  shipping_free_threshold: number;
  shipping_region: string;
  shipping_return_policy: string;
  seo_site_name: string;
  seo_site_description: string;
  seo_site_url: string;
  seo_og_image_path: string;
  seo_favicon_url: string;
  seo_meta_keywords: string;
  seo_search_indexable: number;
  seo_robots_mode: string;
  seo_robots_custom_text: string;
  seo_llms_mode: string;
  seo_llms_custom_text: string;
  mileage_earn_rate: number;
};

export type StoreSettings = {
  storeName: string;
  ownerName: string;
  businessNo: string;
  mailOrderBusinessNo: string;
  csPhone: string;
  csHours: string;
  csEmail: string;
  shippingBaseFee: number;
  shippingFreeThreshold: number;
  shippingRegion: string;
  shippingReturnPolicy: string;
  seoSiteName: string;
  seoSiteDescription: string;
  seoSiteUrl: string;
  seoOgImagePath: string;
  seoFaviconUrl: string;
  seoMetaKeywords: string;
  seoSearchIndexable: boolean;
  seoRobotsMode: SeoFileMode;
  seoRobotsCustomText: string;
  seoLlmsMode: SeoFileMode;
  seoLlmsCustomText: string;
  mileageEarnRate: number;
};

type SeoFileMode = 'auto' | 'custom';

const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: '',
  ownerName: '',
  businessNo: '',
  mailOrderBusinessNo: '',
  csPhone: '',
  csHours: '',
  csEmail: '',
  shippingBaseFee: 0,
  shippingFreeThreshold: 0,
  shippingRegion: '',
  shippingReturnPolicy: '',
  seoSiteName: '',
  seoSiteDescription: '',
  seoSiteUrl: '',
  seoOgImagePath: '',
  seoFaviconUrl: '',
  seoMetaKeywords: '',
  seoSearchIndexable: true,
  seoRobotsMode: 'auto',
  seoRobotsCustomText: '',
  seoLlmsMode: 'auto',
  seoLlmsCustomText: '',
  mileageEarnRate: 1,
};

function toStoreSettings(row: StoreSettingsRow): StoreSettings {
  return {
    storeName: row.store_name,
    ownerName: row.owner_name,
    businessNo: row.business_no,
    mailOrderBusinessNo: row.mail_order_business_no,
    csPhone: row.cs_phone,
    csHours: row.cs_hours,
    csEmail: row.cs_email,
    shippingBaseFee: row.shipping_base_fee,
    shippingFreeThreshold: row.shipping_free_threshold,
    shippingRegion: row.shipping_region,
    shippingReturnPolicy: row.shipping_return_policy,
    seoSiteName: row.seo_site_name,
    seoSiteDescription: row.seo_site_description,
    seoSiteUrl: row.seo_site_url,
    seoOgImagePath: row.seo_og_image_path,
    seoFaviconUrl: row.seo_favicon_url,
    seoMetaKeywords: row.seo_meta_keywords,
    seoSearchIndexable: row.seo_search_indexable === 1,
    seoRobotsMode: row.seo_robots_mode === 'custom' ? 'custom' : 'auto',
    seoRobotsCustomText: row.seo_robots_custom_text,
    seoLlmsMode: row.seo_llms_mode === 'custom' ? 'custom' : 'auto',
    seoLlmsCustomText: row.seo_llms_custom_text,
    mileageEarnRate: row.mileage_earn_rate,
  };
}

async function getStoreSettings(): Promise<StoreSettings> {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM store_settings WHERE id = 1').first<StoreSettingsRow>();
  return row ? toStoreSettings(row) : DEFAULT_STORE_SETTINGS;
}

type StoreInfoInput = {
  storeName: string;
  ownerName: string;
  businessNo: string;
  mailOrderBusinessNo: string;
  csPhone: string;
  csHours: string;
  csEmail: string;
};

async function updateStoreInfo(input: StoreInfoInput): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO store_settings (id, store_name, owner_name, business_no, mail_order_business_no, cs_phone, cs_hours, cs_email)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         store_name = excluded.store_name,
         owner_name = excluded.owner_name,
         business_no = excluded.business_no,
         mail_order_business_no = excluded.mail_order_business_no,
         cs_phone = excluded.cs_phone,
         cs_hours = excluded.cs_hours,
         cs_email = excluded.cs_email,
         updated_at = CURRENT_TIMESTAMP`
    )
    .bind(
      input.storeName.trim(),
      input.ownerName.trim(),
      input.businessNo.trim(),
      input.mailOrderBusinessNo.trim(),
      input.csPhone.trim(),
      input.csHours.trim(),
      input.csEmail.trim()
    )
    .run();
}

type ShippingPolicyInput = {
  baseFee: number;
  freeThreshold: number;
  region: string;
  returnPolicy: string;
};

async function updateShippingPolicy(input: ShippingPolicyInput): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO store_settings (id, shipping_base_fee, shipping_free_threshold, shipping_region, shipping_return_policy)
       VALUES (1, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         shipping_base_fee = excluded.shipping_base_fee,
         shipping_free_threshold = excluded.shipping_free_threshold,
         shipping_region = excluded.shipping_region,
         shipping_return_policy = excluded.shipping_return_policy,
         updated_at = CURRENT_TIMESTAMP`
    )
    .bind(input.baseFee, input.freeThreshold, input.region.trim(), input.returnPolicy.trim())
    .run();
}

// 적립금 정책: 주문 결제 완료 시 "실 결제금액"의 N%를 적립한다.
async function updateMileagePolicy(earnRate: number): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO store_settings (id, mileage_earn_rate)
       VALUES (1, ?)
       ON CONFLICT(id) DO UPDATE SET
         mileage_earn_rate = excluded.mileage_earn_rate,
         updated_at = CURRENT_TIMESTAMP`
    )
    .bind(earnRate)
    .run();
}

type SeoSettingsInput = {
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  ogImagePath: string;
  faviconUrl: string;
  metaKeywords: string;
  searchIndexable: boolean;
  robotsMode: SeoFileMode;
  robotsCustomText: string;
  llmsMode: SeoFileMode;
  llmsCustomText: string;
};

async function updateSeoSettings(input: SeoSettingsInput): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      `INSERT INTO store_settings (
         id, seo_site_name, seo_site_description, seo_site_url, seo_og_image_path,
         seo_favicon_url, seo_meta_keywords, seo_search_indexable,
         seo_robots_mode, seo_robots_custom_text, seo_llms_mode, seo_llms_custom_text
       )
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         seo_site_name = excluded.seo_site_name,
         seo_site_description = excluded.seo_site_description,
         seo_site_url = excluded.seo_site_url,
         seo_og_image_path = excluded.seo_og_image_path,
         seo_favicon_url = excluded.seo_favicon_url,
         seo_meta_keywords = excluded.seo_meta_keywords,
         seo_search_indexable = excluded.seo_search_indexable,
         seo_robots_mode = excluded.seo_robots_mode,
         seo_robots_custom_text = excluded.seo_robots_custom_text,
         seo_llms_mode = excluded.seo_llms_mode,
         seo_llms_custom_text = excluded.seo_llms_custom_text,
         updated_at = CURRENT_TIMESTAMP`
    )
    .bind(
      input.siteName.trim(),
      input.siteDescription.trim(),
      input.siteUrl.trim(),
      input.ogImagePath.trim(),
      input.faviconUrl.trim(),
      input.metaKeywords.trim(),
      input.searchIndexable ? 1 : 0,
      input.robotsMode,
      input.robotsCustomText,
      input.llmsMode,
      input.llmsCustomText
    )
    .run();
}

export { getStoreSettings, updateMileagePolicy, updateSeoSettings, updateShippingPolicy, updateStoreInfo };
export type { SeoFileMode };
