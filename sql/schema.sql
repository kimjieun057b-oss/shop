-- 테이블 첫 생성

-- Cloudflare D1(SQLite)에 그대로 실행하는 원본 DDL. ORM 없이 바인딩(env.DB)으로 직접 쿼리한다.
-- app/(admin)/operate-admin/popups, events, notices 화면과 회원가입/로그인 화면의 필드를 맞춰 정의했다.

-- 회원(고객) 계정. password_hash는 "iterations:salt:hash"(PBKDF2, 각 hex) 형식으로 저장한다.
-- status는 관리자 회원관리에서 변경하는 정상/정지/탈퇴 상태값이며, 정지·탈퇴 상태는 로그인을 막는다.
-- status_reason은 정지/탈퇴로 바꿀 때 관리자가 입력한 사유(정상으로 되돌리면 비움)다.
-- last_login_at은 로그인(가입 직후 자동 로그인 포함) 성공 시마다 갱신되고, 로그인 이력이
-- 없으면 NULL이다.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT '정상',
  status_reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  last_login_at TEXT
);

-- 관리자(운영진) 계정. users와 완전히 분리된 별도 네임스페이스로 둔다(세션 쿠키/KV 접두사도 분리).
-- password_hash 형식은 users와 동일한 "iterations:salt:hash"(PBKDF2, 각 hex).
-- role: 최초로 등록되는 계정이 '대표운영자'가 되고(1명만 존재), 이후 등록되는 계정은 모두 '부운영자'다.
-- 대표운영자는 비활성화·삭제할 수 없다. status가 '비활성'이면 로그인을 막는다.
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '부운영자',
  status TEXT NOT NULL DEFAULT '활성',
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  last_login_at TEXT
);

-- 환경설정: 쇼핑몰 기본정보/배송정책/SEO 설정을 담는 단일 행(id=1 고정) 테이블.
-- 탭별로 저장 버튼이 분리돼 있어, 각 UPDATE는 해당 탭의 컬럼만 갱신한다.
CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT '',
  owner_name TEXT NOT NULL DEFAULT '',
  business_no TEXT NOT NULL DEFAULT '',
  -- mail_order_business_no: 통신판매업 신고번호(전자상거래법상 쇼핑몰 푸터 표기 필수 항목).
  mail_order_business_no TEXT NOT NULL DEFAULT '',
  cs_phone TEXT NOT NULL DEFAULT '',
  cs_hours TEXT NOT NULL DEFAULT '',
  cs_email TEXT NOT NULL DEFAULT '',
  shipping_base_fee INTEGER NOT NULL DEFAULT 0,
  shipping_free_threshold INTEGER NOT NULL DEFAULT 0,
  shipping_region TEXT NOT NULL DEFAULT '',
  shipping_return_policy TEXT NOT NULL DEFAULT '',
  seo_site_name TEXT NOT NULL DEFAULT '',
  seo_site_description TEXT NOT NULL DEFAULT '',
  seo_site_url TEXT NOT NULL DEFAULT '',
  seo_og_image_path TEXT NOT NULL DEFAULT '',
  seo_favicon_url TEXT NOT NULL DEFAULT '',
  seo_meta_keywords TEXT NOT NULL DEFAULT '',
  seo_search_indexable INTEGER NOT NULL DEFAULT 1,
  seo_robots_mode TEXT NOT NULL DEFAULT 'auto' CHECK (seo_robots_mode IN ('auto', 'custom')),
  seo_robots_custom_text TEXT NOT NULL DEFAULT '',
  seo_llms_mode TEXT NOT NULL DEFAULT 'auto' CHECK (seo_llms_mode IN ('auto', 'custom')),
  seo_llms_custom_text TEXT NOT NULL DEFAULT '',
  -- 적립금 정책: 주문 결제 완료 시 "실 결제금액(쿠폰·적립금 차감 후)"의 N%를 적립한다.
  mileage_earn_rate INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 팝업관리: 쇼핑몰 접속 시 노출되는 레이어 팝업.
-- is_active는 관리자가 직접 켜고 끄는 노출 스위치이고, 실제 노출 여부는
-- 여기에 start_date/end_date 기간까지 함께 보고 애플리케이션에서 계산한다.
CREATE TABLE IF NOT EXISTS popups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  image_file_name TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 이벤트관리: 쇼핑몰에 노출되는 이벤트 게시물.
-- is_visible은 기간과 무관하게 노출을 켜고 끄는 별도 스위치이고,
-- 진행중/진행예정/종료 같은 진행상태는 start_date/end_date로 애플리케이션에서 계산한다.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  thumbnail_file_name TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  is_visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 공지사항관리: 쇼핑몰에 노출되는 공지사항.
-- is_pinned인 글은 등록일과 무관하게 목록 상단에 고정 노출된다.
CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- FAQ관리: 쇼핑몰에 노출되는 자주 묻는 질문(문의게시판). 공지사항과 동일한 구조로 둔다.
-- is_pinned인 글은 등록일과 무관하게 목록 상단에 고정 노출된다.
CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 공지사항관리 '약관·정책' 탭: 개인정보처리방침/이용약관 단일 문서 2건.
-- 등록/삭제 없이 id가 고정된 2행만 존재하며, 행이 없으면 애플리케이션 코드의
-- 기본값(lib/db/policies.ts)을 그대로 보여준다(store_settings와 같은 패턴).
CREATE TABLE IF NOT EXISTS policy_documents (
  id TEXT PRIMARY KEY CHECK (id IN ('privacy', 'terms')),
  title TEXT NOT NULL,
  effective_date TEXT NOT NULL,
  content TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 카테고리관리: 상품을 분류하는 카테고리. status가 '숨김'이어도 기존에 연결된
-- 상품·주문 데이터는 그대로 남아 있어야 하므로 삭제 대신 숨김 처리로 운영한다.
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT '사용'
);

-- 상품관리: 신발/의류 쇼핑몰 상품. gender/is_new/is_best 등은 INDUSTRY-SPECIFIC 필드다.
-- images_json은 썸네일 외 추가 이미지 URL 배열을 JSON 텍스트로 저장한다(현재 관리자 폼에는
-- 썸네일 1장만 올리는 UI만 있어 수정 시에는 이 컬럼을 건드리지 않고 등록 당시 값을 그대로 둔다).
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL DEFAULT '',
  gender TEXT NOT NULL DEFAULT 'unisex',
  category_id INTEGER NOT NULL REFERENCES categories(id),
  description TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  discount_price INTEGER,
  discount_rate INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT '진열',
  is_new INTEGER NOT NULL DEFAULT 0,
  is_best INTEGER NOT NULL DEFAULT 0,
  thumbnail_url TEXT NOT NULL DEFAULT '',
  images_json TEXT NOT NULL DEFAULT '[]',
  -- rating_avg/review_count는 reviews 테이블의 비정규화 캐시다. 상품 목록/정렬에서 매번
  -- AVG/COUNT 집계를 하지 않도록 리뷰가 등록/수정/삭제(숨김 포함)될 때마다 애플리케이션이 재계산해 갱신한다.
  rating_avg REAL NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

-- 상품 옵션: 색상×사이즈 2축 구조(INDUSTRY-SPECIFIC). option_name은 모든 상품에서
-- "색상/사이즈"로 고정이라 테이블에 따로 두지 않고 애플리케이션에서 상수로 붙인다.
CREATE TABLE IF NOT EXISTS product_options (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  color TEXT NOT NULL,
  size INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  additional_price INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_product_options_product_id ON product_options(product_id);

-- 장바구니: 회원 1명 x 상품옵션 1개당 한 행. 같은 옵션을 다시 담으면 수량만 늘어나도록
-- (user_id, product_option_id)에 유니크 제약을 둔다.
CREATE TABLE IF NOT EXISTS cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_option_id INTEGER NOT NULL REFERENCES product_options(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  UNIQUE (user_id, product_option_id)
);

CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);

-- 위시리스트(찜): 회원 1명 x 상품 1개당 한 행. 같은 상품을 다시 찜해도 중복 저장되지
-- 않도록 (user_id, product_id)에 유니크 제약을 둔다.
CREATE TABLE IF NOT EXISTS wishlists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  UNIQUE (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_wishlists_user_id ON wishlists(user_id);

-- 최근 본 상품: 회원 1명 x 상품 1개당 한 행만 유지하고, 같은 상품을 다시 보면
-- viewed_at만 갱신해 조회 시각 기준 최신순으로 보여준다.
CREATE TABLE IF NOT EXISTS recent_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  viewed_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  UNIQUE (user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_recent_views_user_id ON recent_views(user_id);

-- 주문관리: 토스페이먼츠 결제 승인(/confirm)이 성공한 뒤에만 주문이 생성되고 '결제완료'
-- 상태로 시작한다. payment_method는 결제수단 표시용 라벨이다. 주문번호는 저장하지 않고
-- id/created_at으로부터 화면에서 계산해 만든다(예: 20261218-00005).
-- carrier/tracking_number는 배송관리 화면에서 관리자가 입력하는 택배사/운송장번호다.
-- 주문 상태가 '배송준비'일 때는 비어 있을 수 있고, '발송 처리' 시점에 채워진다.
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT '결제완료',
  payment_method TEXT NOT NULL DEFAULT '',
  -- total_amount는 쿠폰 할인·적립금 사용이 모두 반영된 "실제 결제 금액"(토스페이먼츠 청구액과 일치)이다.
  -- discount_amount/user_coupon_id는 쿠폰을 쓰지 않은 주문이면 각각 0/NULL이다.
  total_amount INTEGER NOT NULL,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  user_coupon_id INTEGER REFERENCES user_coupons(id),
  -- mileage_used: 이 주문에서 사용한 적립금(결제금액에서 차감). mileage_earned: 이 주문으로
  -- 적립된 금액(결제 완료 시 즉시 지급). 둘 다 mileage_ledger에 같은 금액의 행이 남는다.
  mileage_used INTEGER NOT NULL DEFAULT 0,
  mileage_earned INTEGER NOT NULL DEFAULT 0,
  -- payment_key: 토스페이먼츠 결제 승인 응답의 paymentKey. 취소/환불 요청을 관리자가
  -- 승인할 때 이 값으로 결제취소 API(/v1/payments/{paymentKey}/cancel)를 호출한다.
  -- refunded_amount: 지금까지 승인되어 실제 환불된 누적 금액(부분환불 포함).
  payment_key TEXT NOT NULL DEFAULT '',
  refunded_amount INTEGER NOT NULL DEFAULT 0,
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  recipient_address TEXT NOT NULL,
  carrier TEXT NOT NULL DEFAULT '',
  tracking_number TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);

-- 주문 상품 스냅샷: 상품명/옵션/가격이 나중에 바뀌어도 과거 주문 내역은 주문 시점 값을
-- 그대로 보여줘야 하므로 products/product_options를 매번 조인하지 않고 그대로 복사해 둔다.
-- product_option_id는 취소/환불 승인 시 재고를 정확히 복구하기 위한 참조다(이 컬럼이
-- 생기기 전에 만들어진 과거 주문은 NULL일 수 있고, 그 경우 재고 복구는 건너뛴다).
-- cancelled_quantity는 지금까지 승인된 취소/환불 요청으로 뺀 수량의 누적값이며,
-- quantity - cancelled_quantity가 현재 유효(취소되지 않은) 수량이다.
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  product_option_id INTEGER REFERENCES product_options(id),
  product_name TEXT NOT NULL,
  option_label TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price INTEGER NOT NULL,
  cancelled_quantity INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 취소/환불 요청: 고객이 주문상세에서 상품(옵션) 단위로 취소/환불을 요청하면 생기는 1건.
-- previous_status는 요청 당시 주문 상태(결제완료/배송준비)를 보관해, 관리자가 반려하거나
-- 부분승인했을 때 주문을 그 상태로 되돌리기 위한 값이다. 요청이 '요청' 상태인 동안
-- orders.status는 '취소요청'으로 바뀌어 기존 주문관리 화면의 취소·환불 필터에 그대로 잡힌다.
-- refund_amount는 '승인' 처리 시 실제로 토스페이먼츠에 취소 요청한 금액이 기록된다.
CREATE TABLE IF NOT EXISTS order_cancel_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  previous_status TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '요청' CHECK (status IN ('요청', '승인', '반려')),
  refund_amount INTEGER NOT NULL DEFAULT 0,
  reject_reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_order_cancel_requests_order_id ON order_cancel_requests(order_id);

-- 취소/환불 요청에 포함된 상품(주문상품) 단위 요청 수량. quantity는 order_items.quantity -
-- cancelled_quantity(그 시점의 잔여 수량)를 넘을 수 없다.
CREATE TABLE IF NOT EXISTS order_cancel_request_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL REFERENCES order_cancel_requests(id),
  order_item_id INTEGER NOT NULL REFERENCES order_items(id),
  quantity INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_cancel_request_items_request_id ON order_cancel_request_items(request_id);

-- 상품 리뷰/평점: 구매 인증 리뷰. order_item_id에 UNIQUE 제약을 둬서 실제 주문한 상품
-- 옵션(order_items) 1건당 리뷰 1건만 작성할 수 있게 하고, 가짜/중복 리뷰를 막는다.
-- (주문 자체가 아니라 order_item에 거는 이유는 한 주문에 상품이 여러 개 담길 수 있어서다.)
-- images_json은 포토리뷰 이미지 URL 배열을 담는 JSON 텍스트로, products.images_json과 같은 패턴이다.
-- status는 관리자가 신고/부적절한 리뷰를 숨길 때 쓰는 노출 스위치이며, 숨겨도 데이터는 삭제하지 않는다
-- (숨김 처리 시에는 products.review_count/rating_avg 재계산에서도 제외해야 한다).
-- admin_reply/replied_at은 cs_inquiries와 같은 패턴으로, 리뷰 1건당 운영자 답글은 1개만 허용한다.
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  order_item_id INTEGER NOT NULL UNIQUE REFERENCES order_items(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  content TEXT NOT NULL,
  images_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT '노출',
  admin_reply TEXT,
  replied_at TEXT,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  updated_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);

-- 배송지록: 마이페이지에서 회원이 직접 등록/수정/삭제하는 배송지 목록.
-- is_default는 회원당 최대 1개만 1이어야 하며, 애플리케이션에서 기본배송지를
-- 지정할 때 같은 user_id의 기존 기본배송지를 먼저 0으로 내린 뒤 지정한다.
CREATE TABLE IF NOT EXISTS addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  label TEXT NOT NULL DEFAULT '',
  recipient_name TEXT NOT NULL,
  recipient_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);

-- CS 문의(1:1 문의): 마이페이지에서 회원이 직접 작성하고, CS관리 화면에서 관리자가 답변한다.
-- order_id는 특정 주문과 연관된 문의(교환/환불 등)일 때만 채워지는 선택 값이다.
-- replied_at은 최초 답변 등록 시각으로 고정하고, 이후 답변 내용을 수정해도 바뀌지 않는다.
CREATE TABLE IF NOT EXISTS cs_inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  order_id INTEGER REFERENCES orders(id),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '답변대기',
  admin_reply TEXT,
  replied_at TEXT,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_cs_inquiries_user_id ON cs_inquiries(user_id);

-- 비밀번호 재설정 토큰: 메일로 보낸 원본 토큰은 저장하지 않고 해시만 저장한다.
-- 재설정 요청 시 같은 회원의 미사용 토큰은 먼저 지우므로, 유효한 토큰은 회원당 항상 0~1개다.
-- used_at이 채워지면(최초 사용 시점) 그 토큰으로는 다시 재설정할 수 없다.
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);

-- 쿠폰관리: 관리자가 등록하는 쿠폰 정책(종류). discount_type이 'fixed'면 discount_value를
-- 원 단위로, 'percent'면 %로 쓴다. max_discount_amount는 정률 쿠폰의 최대 할인 금액이며
-- 0이면 제한이 없다(정액 쿠폰에서는 쓰지 않는다). valid_days는 "발급일로부터 N일"이다.
-- status가 '중지'면 신규 발급만 막고, 이미 발급된 user_coupons는 그대로 쓸 수 있다.
CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('fixed', 'percent')),
  discount_value INTEGER NOT NULL,
  min_order_amount INTEGER NOT NULL DEFAULT 0,
  max_discount_amount INTEGER NOT NULL DEFAULT 0,
  valid_days INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT '사용',
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

-- 쿠폰 발급 내역: coupons(정책) 1건을 회원 1명에게 발급한 기록. expires_at은 발급 시점에
-- coupons.valid_days로 계산해 고정 저장하므로, 이후 정책의 valid_days가 바뀌어도 이미
-- 발급된 건의 만료일은 바뀌지 않는다. used_at/order_id는 결제에 실제로 사용했을 때만 채워진다
-- (사용 전까지는 같은 회원이 같은 정책으로 여러 번 발급받아도 막지 않는다. 예: 이벤트 쿠폰 중복 지급).
CREATE TABLE IF NOT EXISTS user_coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  coupon_id INTEGER NOT NULL REFERENCES coupons(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  issued_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP),
  expires_at TEXT NOT NULL,
  used_at TEXT,
  order_id INTEGER REFERENCES orders(id)
);

CREATE INDEX IF NOT EXISTS idx_user_coupons_user_id ON user_coupons(user_id);
CREATE INDEX IF NOT EXISTS idx_user_coupons_coupon_id ON user_coupons(coupon_id);

-- 적립금 내역(원장): 적립/사용/지급/차감을 모두 한 테이블에 쌓는 이력 테이블이며, 현재 잔액은
-- 이 테이블의 amount 합(SUM)으로 구한다(별도 잔액 컬럼을 두지 않아 동기화 문제가 없다).
-- amount는 적립·관리자지급이면 양수, 사용·관리자차감이면 음수이고, balance_after는 그 시점의
-- 잔액 스냅샷(이력 화면에서 매번 SUM을 다시 계산하지 않기 위한 값)이다.
-- order_id는 주문 적립('적립')/주문 사용('사용')일 때만 채워지고, 관리자 지급/차감은 NULL이다.
CREATE TABLE IF NOT EXISTS mileage_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('적립', '사용', '관리자지급', '관리자차감')),
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  order_id INTEGER REFERENCES orders(id),
  created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
);

CREATE INDEX IF NOT EXISTS idx_mileage_ledger_user_id ON mileage_ledger(user_id);
