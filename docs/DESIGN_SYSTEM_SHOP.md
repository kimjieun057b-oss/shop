<!--
이 문서는 쇼핑몰 "고객(Storefront)" 화면 전용 디자인 시스템이다. 관리자(operate-admin) 화면은
docs/DESIGN_SYSTEM.md를 그대로 유지하며 당분간 변경하지 않는다(필수 기능만 담은 보일러플레이트로
고정). 이 두 문서는 토큰을 공유하지 않는다 — 어드민 쪽 `--color-gray-*`/`--color-primary` 등은
절대 참조하지 않고, 고객 화면은 아래 팔레트만 쓴다.

디자인 "철학/체크리스트"는 루트의 DESIGN.md를 따르고, 이 문서는 그 철학을 고객 화면의 구체적인
색상/타이포/스페이싱/컴포넌트 값으로 번역한 것이다.
-->

# DESIGN SYSTEM: 쇼핑몰 고객(Storefront) 화면 — 디자인 토큰 & 컴포넌트 가이드

## 0. 참고 레퍼런스 & 방향성

- 레퍼런스: Cafe24 디자인센터 샘플 상품상세 템플릿("Vintage No. 24" 상품,
  `ecudemo415629.cafe24.com`) — **완전 모노크롬, 여백 중심, 각진 플랫 UI**.
- 방향성 요약:
  - 포인트 컬러 없음. 검정/흰색/회색만 사용.
  - **페이지 배경은 항상 흰색**(어드민처럼 회색 배경을 쓰지 않음).
  - 보더/구분선 대신 **여백으로 섹션을 구분**.
  - 버튼·카드·인풋은 **각진 모서리**(`rounded-none`) — 어드민(`rounded-md`)과 시각적으로 구분.
  - 폰트는 CLAUDE.md 지침대로 **Noto Sans KR을 그대로 유지**한다(레퍼런스의 콘덴스드 산세리프
    느낌은 별도 폰트 추가 없이 자간/대문자 처리로 근사한다).
- 적용 범위: `app/(site)` 하위 전체(홈/상품목록/상품상세/장바구니/체크아웃/마이페이지 등).

---

## 1. 색상

새 CSS 변수를 추가하지 않고 **Tailwind v4 기본 팔레트**(이 프로젝트의 `@theme`가 건드리지 않은
`black`/`white`/`neutral-*`)만 쓴다. 이렇게 하면 어드민의 `--color-gray-*` 재정의와 전혀
충돌하지 않는다.

| 용도 | 클래스 | 비고 |
|---|---|---|
| 페이지 배경 | `bg-white` | 항상 흰색, 예외 없음 |
| 기본 텍스트(ink) | `text-neutral-900` | |
| 보조 텍스트(muted) | `text-neutral-500` | 설명, 캡션 |
| placeholder / disabled | `text-neutral-400` | |
| 얇은 구분선 | `border-neutral-200` | 헤더 하단, 리스트 구분 등 최소한으로만 |
| 강조 보더(hover, 포커스) | `border-neutral-900` / `border-black` | |
| 버튼 primary 배경 | `bg-black` (hover: `hover:bg-neutral-800`) | |
| 버튼 primary 텍스트 | `text-white` | |
| 버튼 outline | `bg-white text-black border border-black` | |
| 비활성 | `bg-neutral-200 text-neutral-400` | |

- **포인트 컬러를 쓰지 않는다.** 할인가는 색이 아니라 **취소선 + 굵기 대비**로 표현한다
  (정가: `text-neutral-400 line-through`, 할인가: `text-neutral-900 font-bold`).
- 폼 유효성 에러 메시지만 예외적으로 Tailwind 기본 `text-red-600`을 쓴다(접근성 원칙상 색만으로
  상태를 전달하지 않도록 항상 에러 문구를 함께 노출한다).
- SOLD OUT 같은 상태 뱃지도 배경색 없이 텍스트만 `text-neutral-400`으로 처리한다.

---

## 2. 타이포그래피

- 전역 `--font-sans`(Noto Sans KR 1순위)를 그대로 쓴다. 별도 폰트를 추가하지 않는다.
- 레퍼런스의 "콘덴스드 산세리프 + 여백" 느낌은 자간(`tracking-tight`/`tracking-wide`)과
  대문자(`uppercase`) 처리로 근사한다.

| 용도 | 클래스 |
|---|---|
| 상품명(상세 페이지 타이틀) | `text-xl sm:text-2xl font-semibold tracking-tight` |
| 가격 | `text-lg font-bold` |
| 카테고리 라벨(브레드크럼 대체) | `text-xs uppercase tracking-wide text-neutral-500` |
| 버튼 텍스트 | `text-sm uppercase tracking-wide font-medium` |
| 본문 설명 | `text-sm leading-relaxed text-neutral-700` |
| 상품 카드 이름/가격 | `text-sm` (이름 `text-neutral-900`, 가격 `font-semibold`) |
| 캡션/footer | `text-xs text-neutral-500` |

---

## 3. 스페이싱 · 레이아웃

- 섹션 간 간격은 넉넉하게: `gap-8`~`gap-12`(32~48px). 보더를 쓰더라도 `border-neutral-100`~
  `border-neutral-200` 1px 라인 정도로 최소화한다.
- 모서리는 전부 각지게(`rounded-none`) — 버튼, 인풋, 상품 카드, 뱃지 모두 라운드 없음.
- 콘텐츠 `max-width`: 그리드성 페이지(홈/상품목록)는 `1440px`, 읽기 흐름이 중요한 상품상세/
  체크아웃은 섹션 내부에서 더 좁게(`max-width: 1200px` 안팎) 잡을 수 있다.
- 헤더 높이: `66px` 안팎(모바일에서 축소 가능), 흰 배경 + `border-b border-neutral-200` 한 줄.

---

## 4. 반응형

CLAUDE.md 지침대로 `sm:`/`md:`/`lg:`를 모두 명시한다.

- 상품상세 2단 컬럼(좌 이미지 / 우 구매정보)은 `lg` 이상에서만 적용. 그 이하는 이미지 먼저
  세로로 쌓고 그 아래 구매정보가 이어지는 1단 스택.
- 우측 구매정보 패널의 `sticky`는 `lg` 이상에서만 켠다(모바일에서는 스크롤에 방해되므로 끔).
- 상품 카드 그리드: 모바일 2열 → `sm` 3열 → `lg` 4열 정도를 기본으로 한다.

---

## 5. 컴포넌트 패턴

### 5.1 버튼
- `components/common/Button.tsx`의 `buttonVariants`에 고객 화면 전용 variant를 추가해 쓴다
  (기존 `primary`/`secondary`/`outline`는 어드민 전용이므로 className을 수정하지 않는다):
  - `shopPrimary`: `rounded-none border border-black bg-black text-white hover:bg-neutral-800`
  - `shopOutline`: `rounded-none border border-black bg-white text-black hover:bg-neutral-50`
- 상품상세의 "장바구니 담기 / 바로 구매" 같은 쌍은 `flex` 내부에서 `flex-1`로 50:50 배치.

### 5.2 상품 카드
- 보더/그림자 없음. 정사각형 이미지(`aspect-square`, `object-cover`) + `mt-3` 여백 +
  상품명(`text-sm text-neutral-900`) + 가격(`text-sm font-semibold`).
- hover 시 이미지 `opacity-80` 정도의 미세한 변화만 준다(과한 애니메이션 지양 — DESIGN.md 7장).

### 5.3 옵션 선택
- 기존 `components/common/Dropdown.tsx`를 재사용해 옵션을 선택하면, 선택된 옵션 줄이 하단에
  누적되는 방식(상품명-옵션명 | 수량 스테퍼 | 소계)으로 쌓는다. 여러 옵션 선택 시 줄이 늘어난다.
- 수량 스테퍼는 `border border-neutral-300`(각진 사각형) `-`/`+` 버튼 + 가운데 숫자.
- 옵션 블록 하단에 `Total` 합계 줄 → 바로 아래 구매 버튼.

### 5.4 상태 뱃지(NEW/BEST/SOLD OUT)
- 배경 없이 텍스트만: `text-[11px] uppercase tracking-wide font-semibold`.
- `NEW`/`BEST`는 `text-neutral-900`, `SOLD OUT`은 `text-neutral-400`.

### 5.5 헤더 / 푸터
- 헤더: 좌측 카테고리 내비 텍스트 링크, 중앙 로고, 우측 검색/장바구니/마이페이지 아이콘.
  흰 배경 + 하단 `border-neutral-200` 한 줄, 그림자 없음.
- 푸터: 사업자 정보 + 약관 링크, `text-xs text-neutral-500`, 넉넉한 상하 패딩(`py-12`).

### 5.6 아코디언형 정보 블록(배송/교환/환불 안내 등)
- 레퍼런스처럼 제목 + 우측 `+`/`×` 토글, 열렸을 때만 본문 노출. 보더는 위아래
  `border-neutral-100` 한 줄씩만.

---

## 6. 어드민과의 관계

- 이 문서와 `docs/DESIGN_SYSTEM.md`(어드민)는 **토큰을 공유하지 않는다.** 어드민은
  `--color-gray-*`/`--color-primary`/`rounded-md` 계열, 고객 화면은 Tailwind 기본
  `neutral`/`black`/`white` + `rounded-none` 계열로 완전히 분리한다.
- `components/common/*` 같은 공용 컴포넌트를 고객 화면에서 쓸 때는, 기존 어드민 variant의
  className은 건드리지 않고 **고객 전용 variant를 새로 추가**하는 방식으로만 확장한다.
- 어드민 화면은 당분간(클라이언트별 요구사항이 확정되기 전까지) 고정 — 이 문서의 변경이 어드민에
  영향을 주지 않는지 매번 확인한다.
