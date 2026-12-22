// cloudflare-env.d.ts(wrangler types로 자동 생성, gitignore 대상)는 wrangler.jsonc의
// d1/kv/r2 바인딩만 선언한다. TOSS_SECRET_KEY처럼 바인딩이 아닌 시크릿(wrangler secret put /
// .dev.vars로 주입)은 거기 나타나지 않으므로, 전역 인터페이스 병합으로 타입만 보강해 둔다.
interface CloudflareEnv {
  TOSS_SECRET_KEY?: string;
}
