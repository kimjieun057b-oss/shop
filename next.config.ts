import type { NextConfig } from "next";

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  images: {
    // picsum.photos: sql/seed-products.sql의 샘플 상품 이미지. 실제 업로드 이미지는
    // R2에 저장되고 /cdn/[...key](같은 origin)로 서빙되므로 별도 등록이 필요 없다.
    remotePatterns: [{ protocol: 'https', hostname: 'picsum.photos' }],
  },
};

initOpenNextCloudflareForDev();

export default nextConfig;
