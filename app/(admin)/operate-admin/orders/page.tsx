'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminListMeta,
  AdminPageHeader,
  AdminPagination,
  AdminPanel,
  AdminSearchInput,
  AdminSelect,
  AdminSummaryCard,
  AdminTable,
  AdminTableActionButton,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  AdminToolbar,
  StatusBadge,
  adminTableAmountClassName,
  adminTableOrderNoClassName,
  type StatusBadgeTone,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../_components/admin-toast-context';

type OrderStatus = '결제완료' | '배송준비' | '배송중' | '배송완료' | '취소요청' | '환불완료';

type OrderItem = {
  name: string;
  option: string;
  quantity: number;
  price: number;
};

type OrderRow = {
  no: string;
  name: string;
  phone: string;
  date: string;
  product: string;
  amount: string;
  status: OrderStatus;
  paymentMethod: string;
  recipient: {
    name: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
};

// 참고 HTML(shop-admin-dashboard-with-orders-shipping.html)의 orderRows를 그대로 옮기고,
// 상세보기 화면에 필요한 주문자/결제/상품 상세 정보를 덧붙인 값.
const ORDER_ROWS_INITIAL: OrderRow[] = [
  {
    no: '20261209-00018',
    name: '김지현',
    phone: '010-****-1234',
    date: '2026.12.09 14:32',
    product: '베이직 라운드 니트 외 1건',
    amount: '₩79,000',
    status: '결제완료',
    paymentMethod: '신용카드(토스페이먼츠)',
    recipient: { name: '김지현', phone: '010-****-1234', address: '서울특별시 강남구 테헤란로 123, 4층' },
    items: [
      { name: '베이직 라운드 니트', option: '아이보리 / L', quantity: 1, price: 49000 },
      { name: '울 비니', option: '블랙 / Free', quantity: 1, price: 30000 },
    ],
  },
  {
    no: '20261209-00017',
    name: '이수민',
    phone: '010-****-2345',
    date: '2026.12.09 13:50',
    product: '데일리 숄더백',
    amount: '₩129,000',
    status: '배송준비',
    paymentMethod: '카카오페이(토스페이먼츠)',
    recipient: { name: '이수민', phone: '010-****-2345', address: '경기도 성남시 분당구 판교역로 235' },
    items: [{ name: '데일리 숄더백', option: '카멜 / Free', quantity: 1, price: 129000 }],
  },
  {
    no: '20261209-00016',
    name: '박지훈',
    phone: '010-****-3456',
    date: '2026.12.09 13:24',
    product: '컴포트 스니커즈',
    amount: '₩59,000',
    status: '배송중',
    paymentMethod: '신용카드(토스페이먼츠)',
    recipient: { name: '박지훈', phone: '010-****-3456', address: '서울특별시 마포구 월드컵북로 400' },
    items: [{ name: '컴포트 스니커즈', option: '화이트 / 250', quantity: 1, price: 59000 }],
  },
  {
    no: '20261209-00015',
    name: '최서연',
    phone: '010-****-4567',
    date: '2026.12.09 12:17',
    product: '베이직 라운드 니트',
    amount: '₩89,000',
    status: '배송완료',
    paymentMethod: '네이버페이(토스페이먼츠)',
    recipient: { name: '최서연', phone: '010-****-4567', address: '인천광역시 연수구 센트럴로 101' },
    items: [{ name: '베이직 라운드 니트', option: '네이비 / M', quantity: 1, price: 89000 }],
  },
  {
    no: '20261208-00014',
    name: '정민서',
    phone: '010-****-5678',
    date: '2026.12.08 18:41',
    product: '데일리 숄더백 외 1건',
    amount: '₩158,000',
    status: '취소요청',
    paymentMethod: '신용카드(토스페이먼츠)',
    recipient: { name: '정민서', phone: '010-****-5678', address: '부산광역시 해운대구 센텀중앙로 55' },
    items: [
      { name: '데일리 숄더백', option: '카멜 / Free', quantity: 1, price: 129000 },
      { name: '울 비니', option: '그레이 / Free', quantity: 1, price: 29000 },
    ],
  },
  {
    no: '20261208-00013',
    name: '한도윤',
    phone: '010-****-6789',
    date: '2026.12.08 16:02',
    product: '컴포트 스니커즈',
    amount: '₩89,000',
    status: '환불완료',
    paymentMethod: '토스페이(토스페이먼츠)',
    recipient: { name: '한도윤', phone: '010-****-6789', address: '대구광역시 수성구 동대구로 88' },
    items: [{ name: '컴포트 스니커즈', option: '블랙 / 260', quantity: 1, price: 89000 }],
  },
  {
    no: '20261208-00012',
    name: '윤서아',
    phone: '010-****-7890',
    date: '2026.12.08 11:20',
    product: '베이직 라운드 니트',
    amount: '₩49,000',
    status: '결제완료',
    paymentMethod: '신용카드(토스페이먼츠)',
    recipient: { name: '윤서아', phone: '010-****-7890', address: '서울특별시 송파구 올림픽로 240' },
    items: [{ name: '베이직 라운드 니트', option: '네이비 / M', quantity: 1, price: 49000 }],
  },
];

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  '결제완료',
  '배송준비',
  '배송중',
  '배송완료',
  '취소요청',
  '환불완료',
];

function formatPrice(value: number) {
  return `₩${value.toLocaleString('ko-KR')}`;
}

// 참고 HTML의 statusClass(): 결제완료/배송완료/환불완료 → s-paid(success)
const ORDER_STATUS_TONE: Record<OrderStatus, StatusBadgeTone> = {
  결제완료: 'success',
  배송준비: 'primary',
  배송중: 'info',
  배송완료: 'success',
  취소요청: 'danger',
  환불완료: 'success',
};

const ORDER_FILTER_TABS: Array<'전체' | OrderStatus> = [
  '전체',
  '결제완료',
  '배송준비',
  '배송중',
  '배송완료',
  '취소요청',
  '환불완료',
];

const PAGE_SIZE = 5;

export default function OrdersPage() {
  const { showToast } = useAdminToastContext();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<OrderRow[]>(ORDER_ROWS_INITIAL);
  const [statusFilter, setStatusFilter] = useState<'전체' | OrderStatus>(() => {
    const statusParam = searchParams.get('status');
    return ORDER_FILTER_TABS.includes(statusParam as (typeof ORDER_FILTER_TABS)[number])
      ? (statusParam as '전체' | OrderStatus)
      : '전체';
  });
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const [detailOrderNo, setDetailOrderNo] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus>('결제완료');

  const filteredOrders = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === '전체' || order.status === statusFilter;
      const matchesKeyword =
        kw.length === 0 || `${order.no} ${order.name} ${order.product}`.toLowerCase().includes(kw);
      return matchesStatus && matchesKeyword;
    });
  }, [orders, statusFilter, keyword]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const detailOrder = orders.find((order) => order.no === detailOrderNo) ?? null;

  const handleFilterChange = (status: '전체' | OrderStatus) => {
    setStatusFilter(status);
    setPage(1);
  };

  function openDetail(order: OrderRow) {
    setDetailOrderNo(order.no);
    setPendingStatus(order.status);
  }

  function closeDetail() {
    setDetailOrderNo(null);
  }

  function handleStatusSave() {
    if (!detailOrder) return;

    if (pendingStatus === detailOrder.status) {
      closeDetail();
      return;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.no === detailOrder.no ? { ...order, status: pendingStatus } : order
      )
    );
    showToast(`주문번호 ${detailOrder.no}의 상태가 '${pendingStatus}'(으)로 변경되었습니다.`);
    closeDetail();
  }

  return (
    <>
      <AdminPageHeader
        title="주문관리"
        description="주문 내역을 확인하고 결제 및 취소·환불 상태를 관리합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => showToast('주문 목록을 새로고침했습니다.')}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="전체 주문" value="18건" />
        <AdminSummaryCard label="결제 완료" value="12건" />
        <AdminSummaryCard label="배송 준비" value="8건" />
        <AdminSummaryCard label="취소·환불 요청" value="2건" tone="danger" />
      </div>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="주문번호, 주문자, 상품명 검색"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
            />
            <AdminSelect defaultValue="전체 기간" aria-label="조회 기간">
              <option>전체 기간</option>
              <option>오늘</option>
              <option>최근 7일</option>
              <option>최근 30일</option>
            </AdminSelect>
          </>
        }
        right={
          <Button
            variant="outline"
            size="small"
            onClick={() => showToast('주문 목록 다운로드 기능은 실제 연동 시 제공됩니다.')}
          >
            ↓ 엑셀 다운로드
          </Button>
        }
      />

      <AdminFilterTabs aria-label="주문 상태 필터">
        {ORDER_FILTER_TABS.map((tab) => (
          <AdminFilterTab
            key={tab}
            active={statusFilter === tab}
            onClick={() => handleFilterChange(tab)}
          >
            {tab}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminPanel>
        <AdminListMeta label="주문 목록" count={`총 ${filteredOrders.length}건`} />
        <AdminTable>
          <AdminTableHead>
            <AdminTableRow>
              <AdminTableHeadCell density="comfortable" className="w-8.75 text-center">
                <CheckBox aria-label="전체 선택" size="medium" />
              </AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문번호</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문자</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문상품</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문일시</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">결제금액</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문상태</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
            </AdminTableRow>
          </AdminTableHead>
          <AdminTableBody>
            {pagedOrders.length > 0 ? (
              pagedOrders.map((order) => (
                <AdminTableRow key={order.no}>
                  <AdminTableCell density="comfortable" className="text-center">
                    <CheckBox aria-label={`${order.no} 선택`} size="medium" />
                  </AdminTableCell>
                  <AdminTableCell density="comfortable" className={adminTableOrderNoClassName}>
                    {order.no}
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    {order.name}
                    <div className="mt-1 text-sm text-gray-400">{order.phone}</div>
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">{order.product}</AdminTableCell>
                  <AdminTableCell density="comfortable">{order.date}</AdminTableCell>
                  <AdminTableCell density="comfortable" className={adminTableAmountClassName}>
                    {order.amount}
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    <StatusBadge tone={ORDER_STATUS_TONE[order.status]}>{order.status}</StatusBadge>
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    <AdminTableActionButton onClick={() => openDetail(order)}>
                      상세보기
                    </AdminTableActionButton>
                  </AdminTableCell>
                </AdminTableRow>
              ))
            ) : (
              <AdminTableRow>
                <AdminTableCell density="comfortable" colSpan={8}>
                  <AdminEmptyState>검색 결과가 없습니다.</AdminEmptyState>
                </AdminTableCell>
              </AdminTableRow>
            )}
          </AdminTableBody>
        </AdminTable>
        <AdminPagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </AdminPanel>

      <div className="mt-5 text-right text-sm text-gray-400">
        ※ 주문 및 결제 정보는 화면 확인을 위한 예시 데이터입니다.
      </div>

      <Dialog
        open={detailOrder != null}
        onOpenChange={(open) => {
          if (!open) closeDetail();
        }}
      >
        <DialogContent className="w-full max-w-130">
          {detailOrder != null && (
            <>
              <DialogHeader title="주문 상세정보" description={detailOrder.no} />
              <DialogBody>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">주문자</dt>
                    <dd className="text-gray-800">
                      {detailOrder.name}
                      <span className="ml-1.5 text-gray-400">{detailOrder.phone}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">주문일시</dt>
                    <dd className="text-gray-800">{detailOrder.date}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">결제수단</dt>
                    <dd className="text-gray-800">{detailOrder.paymentMethod}</dd>
                  </div>
                  <div>
                    <dt className="mb-1 text-sm text-gray-400">주문상태</dt>
                    <dd>
                      <StatusBadge tone={ORDER_STATUS_TONE[detailOrder.status]}>
                        {detailOrder.status}
                      </StatusBadge>
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="mb-1 text-sm text-gray-400">배송지</dt>
                    <dd className="text-gray-800">
                      {detailOrder.recipient.name} · {detailOrder.recipient.phone}
                      <br />
                      {detailOrder.recipient.address}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4.5 border-t border-gray-100 pt-4">
                  <p className="mb-2.5 text-sm text-gray-400">주문 상품</p>
                  <div className="flex flex-col gap-2.5">
                    {detailOrder.items.map((item, index) => (
                      <div
                        key={`${detailOrder.no}-${index}`}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="text-gray-800">{item.name}</span>
                          <span className="ml-1.5 text-gray-400">
                            {item.option} · {item.quantity}개
                          </span>
                        </span>
                        <span className="shrink-0 font-medium text-gray-800">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-sm font-semibold text-gray-900">
                    <span>총 결제금액</span>
                    <span>
                      {formatPrice(
                        detailOrder.items.reduce(
                          (sum, item) => sum + item.price * item.quantity,
                          0
                        )
                      )}
                    </span>
                  </div>
                </div>

                <div className="mt-4.5 flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3.75 py-3">
                  <span className="text-sm font-medium text-gray-700">주문 상태 변경</span>
                  <AdminSelect
                    aria-label="주문 상태 변경"
                    value={pendingStatus}
                    onChange={(event) => setPendingStatus(event.target.value as OrderStatus)}
                  >
                    {ORDER_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </AdminSelect>
                </div>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={closeDetail}>
                  닫기
                </Button>
                <Button onClick={handleStatusSave}>변경 저장</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
