<!--
이 문서는 docs/page-design/shop-admin-dashboard-demo.html을 기준 레퍼런스로 삼아 정리한
디자인 시스템(토큰 + 컴포넌트 패턴) 베이스라인입니다. 디자인 "철학/체크리스트"는 루트의
DESIGN.md를 따르고, 이 문서는 그 철학을 이 프로젝트의 구체적인 색상/타이포/스페이싱 값으로
번역한 것이다.

2026-12-28부터 이 문서는 **관리자(operate-admin) 화면 전용**이다. 관리자 화면은 필수 기능만
갖춘 보일러플레이트로 고정하고 당분간 변경하지 않는다. 쇼핑몰 고객 화면(스토어프런트)은 더 이상
이 문서의 토큰을 공유하지 않고, 별도 문서 [`docs/DESIGN_SYSTEM_SHOP.md`](./DESIGN_SYSTEM_SHOP.md)
의 독립된 토큰을 쓴다.
-->

# DESIGN SYSTEM: 관리자(Admin) 화면 — 디자인 토큰 & 컴포넌트 가이드

## 0. 참고 레퍼런스

- 레퍼런스 데모: [`docs/page-design/shop-admin-dashboard-demo.html`](./page-design/shop-admin-dashboard-demo.html)
  (관리자 대시보드 — 사이드바, 지표 카드, 매출 추이 차트, 테이블, 상태 배지 등 핵심 패턴 포함)
- 적용 범위: **관리자(operate-admin) 화면 전용.** 쇼핑몰 고객 화면은
  [`docs/DESIGN_SYSTEM_SHOP.md`](./DESIGN_SYSTEM_SHOP.md)를 따른다(두 화면군은 토큰을 공유하지 않음).
- 구현 위치: 아래 토큰은 `app/globals.css`의 `@theme` 블록(Tailwind v4 CSS 기반 테마)에 그대로
  대응된다. 임의값(arbitrary value) 대신 이 토큰을 Tailwind 클래스로 사용한다(CLAUDE.md 지침).

---

## 1. 레이아웃 셸

### 1.1 관리자(Admin) 셸 — 데모 기준
```
┌ sidebar(고정, 폭 --spacing-sidebar) ─┬ topbar(높이 --spacing-topbar) ───────┐
│  brand                               │ breadcrumb          user menu        │
│  nav (쇼핑몰 운영 / 고객·콘텐츠)        ├───────────────────────────────────────┤
│  sidebar-bottom(환경설정)             │ content(max-width: --spacing-content, │
│                                       │          padding: --spacing-content-* )│
└───────────────────────────────────────┴───────────────────────────────────────┘
```
- 데스크톱: 사이드바 232px, 1050px 이하(태블릿)에서 205px로 축소, 640px 이하(모바일)에서
  아이콘 전용 64px로 축소(텍스트 라벨/셰브론 숨김).
- `content`는 `max-width: 1440px`, 중앙 정렬.

### 1.2 고객(Storefront) 셸
- 2026-12-28부터 고객 화면은 이 문서가 아니라 [`docs/DESIGN_SYSTEM_SHOP.md`](./DESIGN_SYSTEM_SHOP.md)의
  레이아웃/토큰을 따른다. 관리자 셸과 토큰을 더 이상 공유하지 않는다.

---

## 2. 색상 토큰

### 2.1 뉴트럴(Neutral) 스케일
데모의 잉크/뮤트/라인 계열 색상을 10단 스케일로 정리했다(50=가장 밝음, 900=가장 어두움).

| 토큰 | 값 | 데모 상 원래 쓰임 | 용도 |
|---|---|---|---|
| `--color-gray-50` | `#f7f8fa` | `--bg` | 페이지 배경 |
| `--color-gray-100` | `#f0f1f3` | thumb bg, divider-strong, hover alt | 서브 배경/구분선(강조) |
| `--color-gray-200` | `#e8ebef` | `--line` | 기본 테두리/구분선 |
| `--color-gray-300` | `#dfe3e8` | btn border | 인풋/버튼 테두리 |
| `--color-gray-400` | `#9aa1aa` | 차트 라벨, metric-foot | 플레이스홀더, 보조 아이콘 |
| `--color-gray-500` | `#858c97` | `--muted` | 보조 텍스트(caption, sub) |
| `--color-gray-600` | `#68717d` | op-icon 등 아이콘 | 아이콘 기본색 |
| `--color-gray-700` | `#4b535e` | td 텍스트 | 본문 텍스트(2차) |
| `--color-gray-800` | `#303640` | btn.primary, toast bg | 강조 텍스트/다크 서피스 |
| `--color-gray-900` | `#252a32` | `--ink` | 본문 기본 텍스트 |

### 2.2 브랜드 / 시맨틱 색상

| 토큰 | 값 | 용도 |
|---|---|---|
| `--color-primary` | `#3478f6` | 브랜드 메인(링크, 포커스, 활성 내비, 차트 라인) |
| `--color-primary-soft` | `#edf4ff` | 브랜드 배경(활성 nav-item, 배송준비 배지 배경) |
| `--color-success` | `#219866` | 성공/완료(결제완료, 진열중, 증가율 ↑는 primary 사용) |
| `--color-success-soft` | `#edf7f1` | 성공 배지 배경 |
| `--color-info-purple` | `#7860c8` | 배송중 등 진행중 상태 강조 |
| `--color-info-purple-soft` | `#f2efff` | 진행중 배지 배경 |
| `--color-warning` | `#d88932` | 주의(재고 임박 등, 예약 토큰) |
| `--color-warning-soft` | `#fff7ec` | 경고 배지 배경(신규 정의) |
| `--color-danger` | `#d65c5c` | 위험/취소/품절(stock-low, 취소·환불) |
| `--color-danger-soft` | `#fff1f0` | 위험 배지 배경 |

> `--color-warning`은 데모 CSS에는 정의돼 있지만 실제로 쓰인 곳이 없다("재고 부족 임박" 같은
> 향후 상태를 위한 예약 토큰). 새 화면에서 "경고" 의미가 필요하면 이 토큰을 사용한다.

### 2.3 상태 배지(Status Badge) 매핑

주문/CS 상태값은 `docs/PRD.md` 5.6절 기준이며, 색상은 위 시맨틱 토큰을 그대로 사용한다.

| 상태 | 텍스트 색 | 배경 색 |
|---|---|---|
| 결제완료 / 진열중(상품) | `--color-success` | `--color-success-soft` |
| 배송준비 | `--color-primary`(약간 짙은 톤) | `--color-primary-soft` |
| 배송중 | `--color-info-purple` | `--color-info-purple-soft` |
| 배송완료 | `--color-success` | `--color-success-soft` |
| 취소 · 환불 | `--color-danger` | `--color-danger-soft` |
| 품절 / 재고 부족(`stock-low`) | `--color-danger` | - (배경 없이 텍스트만) |

---

## 3. 타이포그래피

기본 바디 폰트 크기는 **14px**(관리자/고객 공통)이며, 실제 UI는 12~14px 대역이 가장 많이
쓰인다. CLAUDE.md 지침에 따라 **Noto Sans KR을 1순위 폰트**로 올리고(데모는 Inter를 1순위로
썼지만, 한글 서비스이므로 Noto Sans KR을 우선한다), Pretendard/Inter를 보조로 둔다.

```css
--font-sans: 'Noto Sans KR', 'Pretendard', Inter, -apple-system, 'Malgun Gothic', sans-serif;
```

| 토큰 | 크기 | weight | letter-spacing(tracking) | 용도 |
|---|---|---|---|---|
| `--text-display` | 23px(1.4375rem) | 700(bold) | `tracking-tight`(-0.7px 상당) | 페이지 타이틀(h1), 지표 값, 차트 합계 |
| `--text-title` | 17px(1.0625rem) | 700(bold) | 기본 | 사이드바 브랜드명 |
| `--text-heading` | 14px(0.875rem) | 700(bold) | `tracking-tight`(-0.2px 상당) | 패널/섹션 제목(h2) |
| `--text-body` | 13px(0.8125rem) | 500(medium)/400 | 기본 | 내비게이션, 샵 이름 박스 |
| `--text-base` | 12px(0.75rem) | 400 | 기본 | 테이블 셀, 서브 텍스트, 버튼, breadcrumb |
| `--text-caption` | 11px(0.6875rem) | 400/600 | 기본 | 지표 설명, footer-note, legend, 배지 |
| `--text-micro` | 10px(0.625rem) | 700(bold) | `tracking-wide`(0.7px 상당) | nav-label, 차트 축 라벨 |

> 데모 CSS의 weight 550/650/750 같은 비표준 값은 Tailwind 표준 weight(400/500/600/700)로
> 반올림해 사용한다(`font-normal`/`font-medium`/`font-semibold`/`font-bold`).

---

## 4. 스페이싱 · 레이아웃 토큰

| 토큰 | 값 | 용도 |
|---|---|---|
| `--spacing-sidebar` | 232px (데스크톱) / 205px (태블릿, `md` 이하) / 64px (모바일, `sm` 이하 — 아이콘만) | 관리자 사이드바 폭 |
| `--spacing-topbar` | 66px | 관리자 topbar / 고객 헤더 높이 |
| `--spacing-content` | `max-width: 1440px` | 콘텐츠 영역 최대 폭 |
| `--spacing-content-x` | 36px (데스크톱) / 22px (태블릿) / 13px (모바일) | 콘텐츠 좌우 패딩 |
| `--radius-sm` | 3px → Tailwind `rounded-sm`(2px)로 근사 | 상태 배지 |
| `--radius-md` | 5~6px → Tailwind `rounded-md`(6px) | 버튼, 패널, 카드, 테이블 wrap |
| `--radius-lg` | 7px → Tailwind `rounded-lg`(8px)로 근사 | 브랜드 마크, 샵 이름 박스 |
| `--radius-full` | 50% → Tailwind `rounded-full` | 아바타, 차트 dot |

반응형 간격(그리드 gap, 카드 패딩)은 브레이크포인트별로 좁아진다 — 5장 참고.

---

## 5. 반응형 브레이크포인트

데모는 커스텀 브레이크포인트(680px, 1050px)를 쓰지만, CLAUDE.md 지침(`sm:`/`md:`/`lg:` 필수
사용)에 맞춰 **Tailwind 표준 브레이크포인트**로 치환해 쓴다.

| 구간 | Tailwind | 데모 대응 구간 | 변화 |
|---|---|---|---|
| 모바일 | `< sm`(640px) | `≤ 680px` | 사이드바 아이콘 전용(64px), 지표 카드 2열→1열 느낌으로 패딩/폰트 축소, `page-head` 세로 배치 |
| 태블릿 | `sm ~ lg`(640~1024px) | `≤ 1050px` | 사이드바 205px, 지표 카드 4열→2열, 2-컬럼 패널 1열로 스택 |
| 데스크톱 | `≥ lg`(1024px) | `> 1050px` | 기준 레이아웃(사이드바 232px, 지표 4열, 2-컬럼 패널) |

> 구현 시 `sm:`/`md:`/`lg:` 모두 명시하고, 중간 구간(`md`)은 태블릿 스타일을 그대로 유지해도
> 무방하다(데모도 680~1050 사이는 단일 구간).

---

## 6. 컴포넌트 패턴

각 항목은 "데모에서의 역할 → 재사용 시 Tailwind 클래스 가이드" 형태로 정리했다.

### 6.1 버튼
- **Default**: `bg-white border border-gray-300 text-gray-700 rounded-md px-3 py-2 text-base` + hover 시 `brightness-97`에 상당하는 `hover:bg-gray-50`
- **Primary**: `bg-gray-800 border-gray-800 text-white rounded-md px-3 py-2 text-base`
- 모든 버튼은 `cursor-pointer`, 포커스 시 `outline-primary/50`(기존 `globals.css` 규칙 재사용)

### 6.2 지표 카드(Metric Card)
- 컨테이너: `bg-white border border-gray-200 rounded-md p-4` (최소 높이 112px → 모바일 100px)
- 라벨(`text-caption text-gray-500`) → 값(`text-display text-gray-900`) → 설명(`text-caption text-gray-400`, 증가율은 `text-primary font-semibold`)

### 6.3 패널 / 카드(Panel)
- `bg-white border border-gray-200 rounded-md`
- 헤더: 높이 55px, `px-4.5 flex items-center justify-between border-b border-gray-200`, 제목은 `text-heading`
- "더보기" 링크는 `text-primary text-base`

### 6.4 테이블
- 헤더(`th`): `h-10 bg-gray-50 text-gray-400 text-micro font-medium text-left px-4 border-b border-gray-200`
- 셀(`td`): `h-13 px-4 text-base text-gray-700 border-b border-gray-100`, 마지막 행은 `border-b-0`
- 금액 컬럼은 `font-semibold text-gray-800`(`amount`), 주문번호는 `tabular-nums text-gray-600`

### 6.5 상태 배지(Status Badge)
- 공통: `inline-block rounded-sm px-2 py-1 text-micro font-semibold`
- 색상은 2.3절 매핑 테이블의 텍스트/배경 토큰 조합 사용

### 6.6 사이드바 내비게이션(Admin)
- 아이템: `h-10.5 flex items-center gap-3 px-3 rounded-md text-gray-600 text-body`
- hover: `hover:bg-gray-50`, active: `bg-primary-soft text-primary font-semibold`
- 그룹 라벨: `text-micro text-gray-400 font-bold tracking-wide px-3`

### 6.7 운영 현황 리스트(Op Row) / 리스트형 액션 아이템
- `h-16 flex items-center gap-3 border-b border-gray-100 last:border-b-0 cursor-pointer`
- 아이콘 박스: `w-8 h-8 border border-gray-200 rounded-md grid place-items-center text-gray-600`
- 카운트: `ml-auto text-lg font-bold`, 화살표: `text-gray-400`

### 6.8 매출 추이 차트
- 데모는 순수 SVG(선그래프 + 그라디언트 fill)로 구현되어 있으나, 실제 구현에서는
  재사용성을 위해 차트 라이브러리(예: Recharts) 도입을 권장한다.
- 라인 색상: `--color-primary`, 영역(fill) 그라디언트: `--color-primary` 28% → 0% opacity
- 그리드/보조 라벨: `--color-gray-400`, 범례 dot: `--color-primary`(`rounded-full w-1.5 h-1.5`)
- 기간 토글 버튼(`7일`/`30일`): 선택되지 않은 상태 `text-gray-400`, 선택 상태 `bg-primary-soft`에
  상당하는 연한 배경 + `font-semibold`

### 6.9 토스트(Toast)
- `fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white rounded-md px-4 py-2.5 text-base`
- 등장/퇴장은 `opacity` + `transition` 200ms 정도로 과하지 않게(DESIGN.md 7장 "과도한 애니메이션 지양")

---

## 7. 접근성 / 상태 (DESIGN.md 연계)

- 모든 인터랙티브 요소는 Default/Hover/Focus/Active/Disabled/Loading/Error/Success 상태를
  정의한다(루트 `DESIGN.md` 7장). 이 문서의 색상 토큰(2장)을 각 상태 색상에 매핑해 사용한다.
- 아이콘은 이모지 대체 대신 아이콘 세트(예: lucide-react)로 교체하는 것을 권장한다 — 데모의
  이모지/문자 아이콘(`▦`, `▤`, `♙` 등)은 레퍼런스 목적의 자리표시자다(`DESIGN.md` 11장 "임의의
  이모지로 UI 아이콘을 대체하지 않는다" 원칙).
- 색상만으로 상태를 전달하지 않도록, 상태 배지는 항상 텍스트 라벨과 함께 사용한다.

---

## 8. 적용 시 Tailwind `@theme` 반영 예시

`app/globals.css`의 `@theme` 블록에 아래 값을 채워 넣으면 이 문서의 토큰을 그대로 Tailwind
유틸리티(`bg-primary`, `text-gray-700`, `rounded-md` 등)로 쓸 수 있다.

```css
@theme {
  --color-primary: #3478f6;
  --color-primary-soft: #edf4ff;

  --color-gray-50: #f7f8fa;
  --color-gray-100: #f0f1f3;
  --color-gray-200: #e8ebef;
  --color-gray-300: #dfe3e8;
  --color-gray-400: #9aa1aa;
  --color-gray-500: #858c97;
  --color-gray-600: #68717d;
  --color-gray-700: #4b535e;
  --color-gray-800: #303640;
  --color-gray-900: #252a32;

  --color-system-success: #219866;
  --color-system-success-soft: #edf7f1;
  --color-system-info-purple: #7860c8;
  --color-system-info-purple-soft: #f2efff;
  --color-system-warning: #d88932;
  --color-system-warning-soft: #fff7ec;
  --color-system-alert: #d65c5c;
  --color-system-alert-soft: #fff1f0;

  --font-sans: 'Noto Sans KR', 'Pretendard', Inter, -apple-system, 'Malgun Gothic', sans-serif;
}
```

> 현재 `app/globals.css`의 `--color-primary: #e85d2f`, 그레이 스케일 등은 다른 프로젝트에서
> 옮겨온 placeholder 값이다. 실제 퍼블리싱 착수 시 위 값으로 교체한다.
