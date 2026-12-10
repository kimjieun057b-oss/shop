'use client';

import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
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

type OrderRow = {
  no: string;
  name: string;
  phone: string;
  date: string;
  product: string;
  amount: string;
  status: OrderStatus;
};

// 참고 HTML(shop-admin-dashboard-with-orders-shipping.html)의 orderRows를 그대로 옮긴 값.
const ORDER_ROWS: OrderRow[] = [
  { no: '20261209-00018', name: '김지현', phone: '010-****-1234', date: '2026.12.09 14:32', product: '베이직 라운드 니트 외 1건', amount: '₩79,000', status: '결제완료' },
  { no: '20261209-00017', name: '이수민', phone: '010-****-2345', date: '2026.12.09 13:50', product: '데일리 숄더백', amount: '₩129,000', status: '배송준비' },
  { no: '20261209-00016', name: '박지훈', phone: '010-****-3456', date: '2026.12.09 13:24', product: '컴포트 스니커즈', amount: '₩59,000', status: '배송중' },
  { no: '20261209-00015', name: '최서연', phone: '010-****-4567', date: '2026.12.09 12:17', product: '베이직 라운드 니트', amount: '₩89,000', status: '배송완료' },
  { no: '20261208-00014', name: '정민서', phone: '010-****-5678', date: '2026.12.08 18:41', product: '데일리 숄더백 외 1건', amount: '₩158,000', status: '취소요청' },
  { no: '20261208-00013', name: '한도윤', phone: '010-****-6789', date: '2026.12.08 16:02', product: '컴포트 스니커즈', amount: '₩89,000', status: '환불완료' },
  { no: '20261208-00012', name: '윤서아', phone: '010-****-7890', date: '2026.12.08 11:20', product: '베이직 라운드 니트', amount: '₩49,000', status: '결제완료' },
];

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
  const [statusFilter, setStatusFilter] = useState<'전체' | OrderStatus>('전체');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const filteredOrders = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return ORDER_ROWS.filter((order) => {
      const matchesStatus = statusFilter === '전체' || order.status === statusFilter;
      const matchesKeyword =
        kw.length === 0 || `${order.no} ${order.name} ${order.product}`.toLowerCase().includes(kw);
      return matchesStatus && matchesKeyword;
    });
  }, [statusFilter, keyword]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleFilterChange = (status: '전체' | OrderStatus) => {
    setStatusFilter(status);
    setPage(1);
  };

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
                    <div className="mt-1 text-[10px] text-gray-400">{order.phone}</div>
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
                    <AdminTableActionButton
                      onClick={() => showToast(`주문번호 ${order.no} 상세 정보 데모입니다.`)}
                    >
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

      <div className="mt-5 text-right text-[11px] text-gray-400">
        ※ 주문 및 결제 정보는 화면 확인을 위한 예시 데이터입니다.
      </div>
    </>
  );
}
