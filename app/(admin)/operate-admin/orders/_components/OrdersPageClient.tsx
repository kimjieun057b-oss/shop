'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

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

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { approveCancelRequestAction, rejectCancelRequestAction, updateOrderStatusAction } from '../actions';
import type { OrderRow, OrderStatus } from './types';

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

function OrdersPageClient({ orders: initialOrders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);
  const [statusFilter, setStatusFilter] = useState<'전체' | OrderStatus>(() => {
    const statusParam = searchParams.get('status');
    return ORDER_FILTER_TABS.includes(statusParam as (typeof ORDER_FILTER_TABS)[number])
      ? (statusParam as '전체' | OrderStatus)
      : '전체';
  });
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const [detailOrderId, setDetailOrderId] = useState<number | null>(null);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus>('결제완료');
  const [rejectReason, setRejectReason] = useState('');
  const [isResolving, setIsResolving] = useState(false);

  const summary = useMemo(
    () => ({
      total: orders.length,
      paid: orders.filter((order) => order.status === '결제완료').length,
      preparing: orders.filter((order) => order.status === '배송준비').length,
      cancelRequested: orders.filter((order) => order.status === '취소요청').length,
    }),
    [orders]
  );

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

  const detailOrder = orders.find((order) => order.id === detailOrderId) ?? null;

  const handleFilterChange = (status: '전체' | OrderStatus) => {
    setStatusFilter(status);
    setPage(1);
  };

  function openDetail(order: OrderRow) {
    setDetailOrderId(order.id);
    setPendingStatus(order.status);
    setRejectReason('');
  }

  function closeDetail() {
    setDetailOrderId(null);
  }

  async function handleApproveCancelRequest() {
    if (!detailOrder?.activeCancelRequest) return;
    setIsResolving(true);
    try {
      const result = await approveCancelRequestAction(detailOrder.activeCancelRequest.id);
      if (result.error) {
        showToast(result.error);
        return;
      }
      showToast(`주문번호 ${detailOrder.no}의 취소/환불 요청을 승인했습니다.`);
      closeDetail();
      router.refresh();
    } finally {
      setIsResolving(false);
    }
  }

  async function handleRejectCancelRequest() {
    if (!detailOrder?.activeCancelRequest) return;
    if (!rejectReason.trim()) {
      showToast('반려 사유를 입력해 주세요.');
      return;
    }
    setIsResolving(true);
    try {
      const result = await rejectCancelRequestAction(detailOrder.activeCancelRequest.id, rejectReason);
      if (result.error) {
        showToast(result.error);
        return;
      }
      showToast(`주문번호 ${detailOrder.no}의 취소/환불 요청을 반려했습니다.`);
      closeDetail();
      router.refresh();
    } finally {
      setIsResolving(false);
    }
  }

  async function handleStatusSave() {
    if (!detailOrder) return;

    if (pendingStatus === detailOrder.status) {
      closeDetail();
      return;
    }

    const prevStatus = detailOrder.status;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === detailOrder.id ? { ...order, status: pendingStatus } : order
      )
    );
    closeDetail();

    const result = await updateOrderStatusAction(detailOrder.id, pendingStatus);
    if (result.error) {
      setOrders((prev) =>
        prev.map((order) => (order.id === detailOrder.id ? { ...order, status: prevStatus } : order))
      );
      showToast(result.error);
      return;
    }
    showToast(`주문번호 ${detailOrder.no}의 상태가 '${pendingStatus}'(으)로 변경되었습니다.`);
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
            onClick={() => {
              router.refresh();
              showToast('주문 목록을 새로고침했습니다.');
            }}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="전체 주문" value={`${summary.total}건`} />
        <AdminSummaryCard label="결제 완료" value={`${summary.paid}건`} />
        <AdminSummaryCard label="배송 준비" value={`${summary.preparing}건`} />
        <AdminSummaryCard
          label="취소·환불 요청"
          value={`${summary.cancelRequested}건`}
          tone={summary.cancelRequested > 0 ? 'danger' : 'default'}
        />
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
                  <AdminEmptyState>주문 내역이 없습니다.</AdminEmptyState>
                </AdminTableCell>
              </AdminTableRow>
            )}
          </AdminTableBody>
        </AdminTable>
        <AdminPagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </AdminPanel>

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

                {detailOrder.activeCancelRequest && (
                  <div className="mt-4.5 rounded-md border border-red-200 bg-red-50 px-3.75 py-3.5">
                    <p className="mb-2 text-sm font-medium text-red-700">고객 취소/환불 요청</p>
                    <div className="mb-2.5 flex flex-col gap-1.5 text-sm">
                      {detailOrder.activeCancelRequest.items.map((item) => (
                        <div key={item.orderItemId} className="flex items-center justify-between text-gray-700">
                          <span className="min-w-0 flex-1">
                            {item.name}
                            <span className="ml-1.5 text-gray-400">
                              {item.option} · {item.quantity}개
                            </span>
                          </span>
                          <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                    <p className="mb-3 text-sm text-gray-600">
                      사유: {detailOrder.activeCancelRequest.reason}
                    </p>

                    <div className="mb-3 flex gap-2">
                      <Button
                        size="small"
                        onClick={handleApproveCancelRequest}
                        disabled={isResolving}
                      >
                        승인(토스페이먼츠 결제취소)
                      </Button>
                    </div>

                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label className="mb-1 block text-xs text-gray-500" htmlFor="reject-reason">
                          반려 사유
                        </label>
                        <input
                          id="reject-reason"
                          type="text"
                          value={rejectReason}
                          onChange={(event) => setRejectReason(event.target.value)}
                          placeholder="반려 사유를 입력하세요"
                          className="w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="small"
                        onClick={handleRejectCancelRequest}
                        disabled={isResolving}
                      >
                        반려
                      </Button>
                    </div>
                  </div>
                )}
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

export { OrdersPageClient };
