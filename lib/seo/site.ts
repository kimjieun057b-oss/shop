// TODO: 실제 배포 도메인/상호명이 정해지면 .env의 NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_SITE_NAME을 채워주세요.
const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.example.com";

export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "쇼핑몰",
  description: "쇼핑몰 설명을 입력하세요.",
  url: rawSiteUrl.replace(/\/$/, ""),
  ogImage: "/og-image.png",
  locale: "ko_KR",
  adminPath: "/operate-admin",
} as const;
