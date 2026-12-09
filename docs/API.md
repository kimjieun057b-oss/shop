<!--
이 문서는 docs/PRD.md(독립형 자체 쇼핑몰 베이스라인)를 기준으로 한 API 명세 베이스라인입니다.
프로젝트별 요구에 따라 엔드포인트를 추가/제외하되, 공통 규칙(인증, 응답/에러 포맷)은 유지합니다.
-->

# API 명세: 독립형 자체 쇼핑몰 — 기본 API 베이스라인

## 0. 개요

- **런타임**: Next.js App Router Route Handlers (`app/api/**/route.ts`), Cloudflare Workers 런타임
- **DB**: Cloudflare D1(SQLite) + Drizzle ORM
- **세션/캐시**: Cloudflare KV
- **파일**: Cloudflare R2 (상품 이미지 등)
- **결제**: 토스페이먼츠
- 데이터 모델의 엔티티/필드 정의는 `docs/PRD.md` 6장을 기준으로 하며, 이 문서는 그 엔티티를 다루는
  API 엔드포인트만 정의한다. 필드 상세가 필요하면 PRD 6장을 함께 참고한다.
- 프런트엔드에서의 호출 규칙(요청/응답 레이어 구조)은 `apis/_README.md`를 따른다.

## 1. 공통 규칙

### 1.1 Base Path
- 고객용 API: `/api/*`
- 관리자용 API: `/api/admin/*` (별도 네임스페이스로 분리, 관리자 세션으로만 접근 가능)

### 1.2 인증
- **회원(고객) 인증**: Access Token(JWT, 클라이언트는 메모리에만 보관) + Refresh Token(HttpOnly·Secure 쿠키).
  - 로그인 성공 시 Access Token은 응답 바디로, Refresh Token은 `Set-Cookie`로 내려준다.
  - Access Token 만료(401) 시 `/api/auth/refresh`로 재발급 → 실패했던 요청 1회 재시도. (`apis/_README.md`의 `client.ts` 동작과 동일)
  - 인증이 필요한 요청은 `Authorization: Bearer <accessToken>` 헤더를 사용한다.
  - 비회원 장바구니는 세션 식별용 쿠키(`guest_cart_id`, KV에 TTL로 저장)로 식별한다.
- **관리자 인증**: 회원 인증과 완전히 분리된 세션 쿠키(`admin_session`, HttpOnly·Secure)를 사용한다.
  단일 관리자 롤 기준이며 세분화된 권한 분리는 범위 밖(PRD 11장).
- 인증이 필요 없는 엔드포인트는 각 표의 "인증" 열에 `-`로 표기한다.

### 1.3 공통 응답 포맷
```json
// 성공
{ "data": { /* ... */ }, "meta": { /* 페이지네이션 등, 없으면 생략 */ } }

// 실패
{ "error": { "code": "PRODUCT_NOT_FOUND", "message": "상품을 찾을 수 없습니다." } }
```
- HTTP 상태 코드: `200/201` 성공, `204` 성공(본문 없음), `400` 요청 오류(Zod 검증 실패 포함),
  `401` 인증 필요/만료, `403` 권한 없음, `404` 리소스 없음, `409` 충돌(재고 부족, 중복 결제 등),
  `422` 비즈니스 규칙 위반, `500` 서버 오류.
- 날짜/시간: ISO 8601(UTC, `Z` suffix). 금액: KRW 정수(원 단위, 소수점 없음).

### 1.4 페이지네이션
- 목록 API는 `?page=1&pageSize=20` 쿼리 파라미터를 기본으로 사용하고, 응답 `meta`에 아래 필드를 포함한다.
```json
"meta": { "page": 1, "pageSize": 20, "totalCount": 134, "totalPages": 7 }
```

### 1.5 동시성/안정성
- 재고 차감 등 동시 쓰기가 중요한 트랜잭션은 D1 트랜잭션 내에서 조건부 업데이트(재시도 포함)로 처리한다.
- 결제 승인은 클라이언트 콜백을 신뢰하지 않고 서버에서 PG 승인 API로 재검증한다(2.6절, PRD 10장).
- PG 웹훅 유실에 대비해 주문 상태를 주기적으로 재확인하는 배치/폴링을 둔다(PRD 9장 가용성).

---

## 2. 엔드포인트

### 2.1 인증 (Auth)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| POST | `/api/auth/signup` | - | 이메일/비밀번호 회원가입. 약관 동의(필수/선택) 포함 |
| POST | `/api/auth/login` | - | 로그인 → Access Token 응답 + Refresh Token 쿠키 발급 |
| POST | `/api/auth/logout` | 회원 | Refresh Token 쿠키 폐기 |
| POST | `/api/auth/refresh` | Refresh 쿠키 | Access Token 재발급 |
| POST | `/api/auth/password-reset/request` | - | 비밀번호 재설정 이메일 발송 |
| POST | `/api/auth/password-reset/confirm` | - | 토큰 검증 후 새 비밀번호 설정 |

**예시: `POST /api/auth/login`**
```json
// Request
{ "email": "user@example.com", "password": "********" }
// Response 200 (Set-Cookie: refresh_token=...; HttpOnly; Secure)
{ "data": { "accessToken": "eyJ...", "user": { "id": "u_1", "name": "김지현", "email": "user@example.com" } } }
```

### 2.2 마이페이지 (Users / Addresses)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/users/me` | 회원 | 내 프로필 조회 |
| PATCH | `/api/users/me` | 회원 | 회원정보 수정(이름, 휴대폰번호, 마케팅 수신 동의 등) |
| PATCH | `/api/users/me/password` | 회원 | 비밀번호 변경 |
| DELETE | `/api/users/me` | 회원 | 회원탈퇴 |
| GET | `/api/users/me/addresses` | 회원 | 배송지 목록 |
| POST | `/api/users/me/addresses` | 회원 | 배송지 추가 |
| PATCH | `/api/users/me/addresses/{id}` | 회원 | 배송지 수정 / 기본 배송지 지정 |
| DELETE | `/api/users/me/addresses/{id}` | 회원 | 배송지 삭제 |

### 2.3 상품 / 카테고리 (Products / Categories)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/categories` | - | 카테고리 트리 조회 |
| GET | `/api/products` | - | 상품 목록. 쿼리: `categoryId`, `keyword`(검색), `sort`(`new`\|`price_asc`\|`price_desc`\|`sales`), `page`, `pageSize` |
| GET | `/api/products/{id}` | - | 상품 상세(이미지, 옵션, 재고, 설명 포함) |

**예시: `GET /api/products?categoryId=c_1&sort=new&page=1&pageSize=20`**
```json
{
  "data": [
    { "id": "p_1", "name": "베이직 라운드 니트", "price": 49000, "discountPrice": null,
      "thumbnailUrl": "https://.../thumb.jpg", "status": "진열", "stock": 120 }
  ],
  "meta": { "page": 1, "pageSize": 20, "totalCount": 58, "totalPages": 3 }
}
```

### 2.4 장바구니 (Cart)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/cart` | 회원 또는 게스트 | 장바구니 조회(상품별 소계, 배송비, 총 결제 예정금액 포함) |
| POST | `/api/cart/items` | 회원 또는 게스트 | 상품 담기(`productId`, `optionId`, `quantity`) |
| PATCH | `/api/cart/items/{itemId}` | 회원 또는 게스트 | 수량/옵션 변경 |
| DELETE | `/api/cart/items/{itemId}` | 회원 또는 게스트 | 단일 삭제 |
| DELETE | `/api/cart/items` | 회원 또는 게스트 | 선택 삭제(`?ids=a,b,c`) |
| POST | `/api/cart/merge` | 회원 | 로그인 시 게스트 장바구니 → 회원 장바구니 병합 |

### 2.5 주문 (Orders)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| POST | `/api/orders` | 회원 | 주문서 생성(배송지, 주문 상품/수량, 배송 메모) → 결제 대기 상태 주문 반환 |
| GET | `/api/orders` | 회원 | 내 주문 목록. 쿼리: `status`(결제완료\|배송준비\|배송중\|배송완료\|취소환불) |
| GET | `/api/orders/{id}` | 회원 | 주문 상세(주문 상품, 결제 정보, 배송 정보/운송장번호) |
| POST | `/api/orders/{id}/cancel` | 회원 | 주문 취소/환불 요청(관리자 승인 플로우로 연결) |

### 2.6 결제 (Payments — 토스페이먼츠)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| POST | `/api/payments/confirm` | 회원 | 결제창 콜백 이후 서버에서 `paymentKey/orderId/amount`를 토스페이먼츠 결제 승인 API로 최종 검증 |
| POST | `/api/payments/{orderId}/cancel` | 관리자 | 토스페이먼츠 결제취소 API 호출(부분/전체) → 주문·배송 상태 동기화 |
| POST | `/api/payments/webhook` | 토스페이먼츠 서버(서명 검증) | 결제 상태 변경 웹훅 수신(가상계좌 입금완료 등) |

**결제 플로우**
1. 클라이언트: 토스페이먼츠 결제위젯/SDK로 결제 요청 → 인증
2. 토스: `successUrl`로 리다이렉트(`paymentKey`, `orderId`, `amount` 포함)
3. 클라이언트 → 서버: `POST /api/payments/confirm`로 위 값 전달
4. 서버: 주문 생성 시점 금액과 비교 검증 → 토스 `/v1/payments/confirm` 승인 API 호출
5. 서버: 승인 성공 시 주문 상태를 `결제완료`로 갱신, 실패 시 `결제실패` 처리(멱등성 키/주문번호로 중복 결제 방지)
6. (선택) 웹훅으로 이후 상태 변경(가상계좌 입금 등) 동기화

### 2.7 콘텐츠 (Notices / Policies)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/notices` | - | 공지사항 목록(고정 공지 상단 노출) |
| GET | `/api/notices/{id}` | - | 공지사항 상세 |
| GET | `/api/policies/privacy` | - | 개인정보처리방침 콘텐츠 |
| GET | `/api/policies/terms` | - | 서비스이용약관 콘텐츠 |

### 2.8 CS 문의 (CS Inquiries)

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/cs/inquiries` | 회원 | 내 문의(1:1 문의/교환/환불 요청) 목록 |
| POST | `/api/cs/inquiries` | 회원 | 문의 등록(`type`: 문의\|교환\|환불, `orderId`는 선택) |
| GET | `/api/cs/inquiries/{id}` | 회원 | 문의 상세(관리자 답변 포함) |

---

## 3. 관리자 API (`/api/admin/*`)

### 3.1 관리자 인증

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| POST | `/api/admin/auth/login` | - | 관리자 로그인(일반 회원 인증과 분리) |
| POST | `/api/admin/auth/logout` | 관리자 | 로그아웃 |

### 3.2 대시보드

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/admin/dashboard/summary` | 관리자 | 오늘 매출/주문/신규 회원/처리 대기 문의 등 최소 지표 + 기간별(7일/30일) 매출 추이 |

### 3.3 회원관리

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/admin/members` | 관리자 | 회원 목록/검색 |
| GET | `/api/admin/members/{id}` | 관리자 | 회원 상세 |
| PATCH | `/api/admin/members/{id}/status` | 관리자 | 회원 상태 변경(정상/정지/탈퇴) |

### 3.4 상품관리

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/admin/products` | 관리자 | 상품 목록/검색 |
| POST | `/api/admin/products` | 관리자 | 상품 등록(옵션/재고 포함) |
| PATCH | `/api/admin/products/{id}` | 관리자 | 상품 수정(진열/숨김 상태 변경 포함) |
| DELETE | `/api/admin/products/{id}` | 관리자 | 상품 삭제 |
| GET | `/api/admin/categories` | 관리자 | 카테고리 목록 |
| POST | `/api/admin/categories` | 관리자 | 카테고리 생성 |
| PATCH | `/api/admin/categories/{id}` | 관리자 | 카테고리 수정 |
| DELETE | `/api/admin/categories/{id}` | 관리자 | 카테고리 삭제 |

### 3.5 주문관리

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/admin/orders` | 관리자 | 주문 목록/검색(상태 필터 포함) |
| GET | `/api/admin/orders/{id}` | 관리자 | 주문 상세 |
| PATCH | `/api/admin/orders/{id}/status` | 관리자 | 주문 상태 변경 |
| POST | `/api/admin/orders/{id}/refund` | 관리자 | 결제 취소/환불 처리(2.6 결제취소 API 호출) |

### 3.6 배송관리

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| PATCH | `/api/admin/shipments/{orderId}` | 관리자 | 배송 상태 변경(배송준비→배송중→배송완료), 운송장번호 입력/연동 |

### 3.7 CS관리

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/admin/cs/inquiries` | 관리자 | 전체 문의 목록(미답변 우선) |
| PATCH | `/api/admin/cs/inquiries/{id}/reply` | 관리자 | 답변 등록/수정, 상태 변경 |

### 3.8 공지사항관리

| Method | Path | 인증 | 설명 |
|---|---|---|---|
| GET | `/api/admin/notices` | 관리자 | 공지사항 목록 |
| POST | `/api/admin/notices` | 관리자 | 공지사항 등록 |
| PATCH | `/api/admin/notices/{id}` | 관리자 | 공지사항 수정(고정 노출 여부 포함) |
| DELETE | `/api/admin/notices/{id}` | 관리자 | 공지사항 삭제 |
| PATCH | `/api/admin/policies/{type}` | 관리자 | 개인정보처리방침/이용약관 콘텐츠 수정(`type`: `privacy`\|`terms`) |

---

## 4. 에러 코드 (예시)

| HTTP | code | 설명 |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Zod 스키마 검증 실패 |
| 401 | `UNAUTHENTICATED` | 로그인 필요 또는 토큰 만료 |
| 403 | `FORBIDDEN` | 권한 없음(관리자 API에 회원 토큰 접근 등) |
| 404 | `PRODUCT_NOT_FOUND` / `ORDER_NOT_FOUND` / `USER_NOT_FOUND` | 리소스 없음 |
| 409 | `OUT_OF_STOCK` | 재고 부족(장바구니/주문 생성 시) |
| 409 | `DUPLICATE_PAYMENT_REQUEST` | 멱등성 키 중복(중복 결제 시도) |
| 422 | `AMOUNT_MISMATCH` | 주문 생성 금액과 결제 승인 금액 불일치 |
| 500 | `INTERNAL_ERROR` | 서버 오류 |

## 5. 참고

- 데이터 모델(엔티티/필드): `docs/PRD.md` 6장
- 사이트맵(프런트/관리자): `docs/PRD.md` 7~8장
- 결제 연동 세부 고려사항: `docs/PRD.md` 10장
- 프런트엔드 API 호출 레이어 규칙: `apis/_README.md`
