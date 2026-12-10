# Admin Domain Components

`docs/page-design/shop-admin-dashboard-demo.html`(관리자 데모)와 `docs/DESIGN_SYSTEM.md`를 기준으로
설계한 관리자 화면 전용 공통 빌딩블록입니다. `components/common`의 범용 UI 프리미티브(Button, Badge,
Input 등)는 그대로 두고, 관리자 화면에서만 반복되는 레이아웃·패턴(사이드바, 탑바, 지표 카드, 패널,
테이블, 상태 배지, 매출 차트 등)을 이 폴더에 모았습니다.

데이터(주문 목록, 상품 목록 등)는 컴포넌트 안에 두지 않고 항상 props로 주입합니다 — 실제 API 연동
전에는 각 페이지에서 데모와 동일한 샘플 데이터를 만들어 넘겨주면 됩니다.

## 레이아웃 셸

### AdminSidebar

고정 좌측 내비게이션. 데스크톱 232px(`lg:w-58`) → 태블릿 205px(`sm:w-51.25`) → 모바일 64px(`w-16`,
아이콘만 표시)로 반응합니다. `brand`/`shopSwitcher`는 완전히 자유로운 슬롯이라, 사용하는 쪽에서
로고·샵 전환 UI를 그대로 채워 넣으면 됩니다.

```tsx
<AdminSidebar
  activeId="dashboard"
  onNavigate={(id) => router.push(`/${id}`)}
  brand={<><span className="mr-2.5 flex size-6.25 items-center justify-center rounded-lg bg-gray-900 text-white">S</span><span className="hidden sm:inline">STORE ADMIN</span></>}
  shopSwitcher={<div className="mx-3.75 my-4.75 rounded-lg border border-gray-200 p-3 text-[13px] text-gray-700">브랜드 스토어</div>}
  sections={[
    { label: '쇼핑몰 운영', items: [{ id: 'dashboard', label: '대시보드', href: '/dashboard', icon: '▦' }] },
  ]}
  footerItem={{ id: 'settings', label: '환경설정', href: '/settings', icon: '⚙' }}
/>
```

### AdminTopbar

브레드크럼 + 우측 슬롯(스토어 바로가기, 사용자 메뉴 등)으로 구성된 상단 바(66px, `h-16.5`).

```tsx
<AdminTopbar
  breadcrumbs={[{ label: '관리자' }, { label: '대시보드' }]}
  rightSlot={<><a href="#">↗ 쇼핑몰 바로가기</a><span>관리자 ⌄</span></>}
/>
```

### AdminPageHeader

페이지 타이틀 + 설명 + 우측 액션 버튼 영역. 모바일에서는 세로로 쌓입니다.

```tsx
<AdminPageHeader
  title="대시보드"
  description="브랜드 스토어의 운영 현황을 한눈에 확인할 수 있습니다."
  actions={<Button variant="outline" size="small">↻ 새로고침</Button>}
/>
```

---

## 등록/수정 폼 페이지

상품 등록, 공지사항 등록·수정처럼 모달 대신 별도 페이지로 이동해 작성하는 폼 공통 레이아웃입니다.
`components/common`의 Input/Textarea/CheckBox/Dropdown 등과 함께 쓰며, 데이터 조회·선택이 핵심인
필드는 `AdminSelect`보다 `components/common/Dropdown`을 사용합니다(AdminSelect는 목록 페이지의
단순 필터용).

### AdminFormSection / AdminFormGrid / AdminFormField / AdminFormActions

```tsx
<AdminFormSection title="공지 내용" description="방문자에게 노출되는 제목과 본문을 입력합니다.">
  <div className="flex flex-col gap-4.5">
    <AdminFormField label="제목" required>
      <Input size="small" value={title} onChange={(e) => setTitle(e.target.value)} />
    </AdminFormField>
    <AdminFormGrid>
      <AdminFormField label="판매가" required>
        <Input size="small" type="number" />
      </AdminFormField>
      <AdminFormField label="할인가">
        <Input size="small" type="number" />
      </AdminFormField>
    </AdminFormGrid>
  </div>
</AdminFormSection>

<AdminFormActions>
  <Button variant="outline" nativeButton={false} render={<Link href={LIST_PATH} />}>취소</Button>
  <Button onClick={handleSubmit}>등록</Button>
</AdminFormActions>
```

`Button`에 `render={<Link href="..." />}`를 넘기면(base-ui의 `render` prop) 버튼 스타일을 유지한
채 실제로는 `<Link>`로 렌더링된다 — 목록으로 돌아가는 액션에 사용한다. `<Link>`는 `<button>`이
아니므로 `nativeButton={false}`를 함께 넘겨야 base-ui의 "native button expected" 경고가 나지
않는다.

---

## 지표 · 패널 · 테이블

### MetricCard

```tsx
<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
  <MetricCard
    label="오늘 매출"
    value="₩1,280,000"
    footnote={<>전일 대비 <span className="font-semibold text-primary">12.5% ↑</span></>}
  />
</div>
```

### AdminPanel / AdminPanelHeader / AdminPanelMoreLink / AdminPanelBody

패널 뼈대입니다. 헤더 오른쪽에는 "더보기" 링크(`AdminPanelMoreLink`)나 툴바를 자유롭게 넣을 수 있습니다.

```tsx
<AdminPanel>
  <AdminPanelHeader
    title="최근 주문"
    rightSlot={<AdminPanelMoreLink href="/orders">전체 주문 보기 ›</AdminPanelMoreLink>}
  />
  <AdminPanelBody>{/* AdminTable 등 */}</AdminPanelBody>
</AdminPanel>
```

### AdminTable 계열

`docs/DESIGN_SYSTEM.md` 6.4절 기준 테이블 뼈대입니다. 금액/주문번호 컬럼은 전용 className을 더해줍니다.

```tsx
<AdminTable>
  <AdminTableHead>
    <AdminTableRow>
      <AdminTableHeadCell>주문번호</AdminTableHeadCell>
      <AdminTableHeadCell>결제금액</AdminTableHeadCell>
      <AdminTableHeadCell>주문상태</AdminTableHeadCell>
    </AdminTableRow>
  </AdminTableHead>
  <AdminTableBody>
    <AdminTableRow>
      <AdminTableCell className={adminTableOrderNoClassName}>20261209-00018</AdminTableCell>
      <AdminTableCell className={adminTableAmountClassName}>₩79,000</AdminTableCell>
      <AdminTableCell><StatusBadge tone="success">결제완료</StatusBadge></AdminTableCell>
    </AdminTableRow>
  </AdminTableBody>
</AdminTable>
```

### StatusBadge

주문/상품 상태 전용 필(pill) 배지입니다. `components/common/Badge`는 테두리형이라 상태 배지의 채워진
배경 스타일과 맞지 않아 분리했습니다. 상태→색상 매핑(`docs/DESIGN_SYSTEM.md` 2.3절):

| 상태 | tone |
|---|---|
| 결제완료 / 진열중 / 배송완료 | `success` |
| 배송준비 | `primary` |
| 배송중 | `info` |
| 취소·환불 / 품절 | `danger` |

### OperationStatusList / OperationStatusItem

"운영 현황" 같은 확인 필요 업무 리스트.

```tsx
<OperationStatusList>
  <OperationStatusItem icon="▱" label="배송 준비" count="8건" href="/shipping" />
  <OperationStatusItem icon="▢" label="미답변 문의" count="5건" href="/cs" />
</OperationStatusList>
```

---

## 매출 차트

### SalesTrendChart

완전히 controlled한 컴포넌트입니다(`activePeriod`/`onPeriodChange`는 필수). 기간별 데이터는 호출하는
쪽에서 준비합니다.

```tsx
'use client';
const [period, setPeriod] = useState(7);

<SalesTrendChart
  data={[
    {
      period: 7,
      label: '최근 7일',
      total: '₩6,840,000',
      average: '₩977,143',
      change: '+12.5%',
      compare: '이전 7일 대비 매출이 증가했습니다.',
      points: [{ label: '12.03', value: 740 }, /* ... */],
    },
  ]}
  activePeriod={period}
  onPeriodChange={setPeriod}
/>
```

---

## 토스트

### AdminToast + useAdminToast

상태는 `hooks/useAdminToast`가 관리하고, `AdminToast`는 표시만 담당합니다(데모의 `notify()`와 동일한
동작 — 2.2초 후 자동으로 사라짐).

```tsx
'use client';
const { message, showToast } = useAdminToast();

<button onClick={() => showToast('화면이 새로고침되었습니다.')}>새로고침</button>
<AdminToast message={message} />
```
