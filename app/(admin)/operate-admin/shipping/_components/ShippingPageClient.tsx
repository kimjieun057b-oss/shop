'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminInlineInput,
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
  adminTableOrderNoClassName,
  type StatusBadgeTone,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { shipOrderAction } from '../actions';
import type { ShippingRow, ShipStatus } from './types';

const CARRIER_OPTIONS = ['CJ대한통운', '한진택배', '롯데택배', '우체국택배'];

const SHIP_STATUS_TONE: Record<ShipStatus, StatusBadgeTone> = {
  배송준비: 'primary',
  배송중: 'info',
  배송완료: 'success',
};

const SHIP_FILTER_TABS: Array<'전체' | ShipStatus> = ['전체', '배송준비', '배송중', '배송완료'];

const PAGE_SIZE = 5;

function ShippingPageClient({ rows: initialRows }: { rows: ShippingRow[] }) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();
  const [rows, setRows] = useState<ShippingRow[]>(initialRows);

  useEffect(() => {
    setRows(initialRows);
  }, [initialRows]);
  const [statusFilter, setStatusFilter] = useState<'전체' | ShipStatus>('전체');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [carrierDrafts, setCarrierDrafts] = useState<Record<number, string>>({});
  const [trackingDrafts, setTrackingDrafts] = useState<Record<number, string>>({});
  const [pendingId, setPendingId] = useState<number | null>(null);

  const summary = useMemo(
    () => ({
      preparing: rows.filter((row) => row.status === '배송준비').length,
      shipping: rows.filter((row) => row.status === '배송중').length,
      delivered: rows.filter((row) => row.status === '배송완료').length,
      trackingMissing: rows.filter((row) => row.status === '배송준비' && row.tracking.length === 0)
        .length,
    }),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesStatus = statusFilter === '전체' || row.status === statusFilter;
      const matchesKeyword =
        kw.length === 0 ||
        `${row.no} ${row.name} ${row.product} ${row.tracking}`.toLowerCase().includes(kw);
      return matchesStatus && matchesKeyword;
    });
  }, [rows, statusFilter, keyword]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleFilterChange = (status: '전체' | ShipStatus) => {
    setStatusFilter(status);
    setPage(1);
  };

  function getCarrierDraft(row: ShippingRow) {
    return carrierDrafts[row.id] ?? row.carrier;
  }

  function getTrackingDraft(row: ShippingRow) {
    return trackingDrafts[row.id] ?? row.tracking;
  }

  async function handleShipAction(row: ShippingRow) {
    const carrier = getCarrierDraft(row);
    const tracking = getTrackingDraft(row);

    if (carrier.trim().length === 0) {
      showToast('택배사를 선택해 주세요.');
      return;
    }
    if (tracking.trim().length === 0) {
      showToast('운송장번호를 입력해 주세요.');
      return;
    }

    setPendingId(row.id);
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, carrier, tracking, status: '배송중' } : r))
    );
    showToast('운송장번호가 입력되고 배송중으로 변경되었습니다.');

    try {
      const result = await shipOrderAction(row.id, carrier, tracking);
      if (result.error) {
        setRows((prev) => prev.map((r) => (r.id === row.id ? row : r)));
        showToast(result.error);
      }
    } catch {
      setRows((prev) => prev.map((r) => (r.id === row.id ? row : r)));
      showToast('발송 처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="배송관리"
        description="배송 준비 상품의 운송장 정보를 입력하고 배송 상태를 관리합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => {
              router.refresh();
              showToast('배송 목록을 새로고침했습니다.');
            }}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="배송 준비" value={`${summary.preparing}건`} />
        <AdminSummaryCard label="배송중" value={`${summary.shipping}건`} />
        <AdminSummaryCard label="배송완료" value={`${summary.delivered}건`} />
        <AdminSummaryCard
          label="운송장 미입력"
          value={`${summary.trackingMissing}건`}
          tone={summary.trackingMissing > 0 ? 'warning' : 'default'}
        />
      </div>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="주문번호, 주문자, 운송장번호 검색"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
            />
            <AdminSelect defaultValue="전체 택배사" aria-label="택배사 필터">
              <option>전체 택배사</option>
              {CARRIER_OPTIONS.map((carrier) => (
                <option key={carrier}>{carrier}</option>
              ))}
            </AdminSelect>
          </>
        }
        right={
          <Button
            variant="outline"
            size="small"
            onClick={() => showToast('일괄 배송 처리 기능은 실제 연동 시 제공됩니다.')}
          >
            일괄 발송 처리
          </Button>
        }
      />

      <AdminFilterTabs aria-label="배송 상태 필터">
        {SHIP_FILTER_TABS.map((tab) => (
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
        <AdminListMeta label="배송 목록" count={`총 ${filteredRows.length}건`} />
        <AdminTable>
          <AdminTableHead>
            <AdminTableRow>
              <AdminTableHeadCell density="comfortable" className="w-8.75 text-center">
                <CheckBox aria-label="전체 선택" size="medium" />
              </AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문번호</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">수령인</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">주문상품</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">택배사</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">운송장번호</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">배송상태</AdminTableHeadCell>
              <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
            </AdminTableRow>
          </AdminTableHead>
          <AdminTableBody>
            {pagedRows.length > 0 ? (
              pagedRows.map((row) => (
                <AdminTableRow key={row.no}>
                  <AdminTableCell density="comfortable" className="text-center">
                    <CheckBox aria-label={`${row.no} 선택`} size="medium" />
                  </AdminTableCell>
                  <AdminTableCell density="comfortable" className={adminTableOrderNoClassName}>
                    {row.no}
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">{row.name}</AdminTableCell>
                  <AdminTableCell density="comfortable">{row.product}</AdminTableCell>
                  <AdminTableCell density="comfortable">
                    {row.carrier ? row.carrier : <span className="text-gray-300">미지정</span>}
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    {row.tracking ? row.tracking : <span className="text-gray-300">미입력</span>}
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    <StatusBadge tone={SHIP_STATUS_TONE[row.status]}>{row.status}</StatusBadge>
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    {row.status === '배송준비' ? (
                      <div className="flex items-center gap-1.5">
                        <AdminSelect
                          aria-label={`${row.no} 택배사 선택`}
                          value={getCarrierDraft(row)}
                          onChange={(e) =>
                            setCarrierDrafts((prev) => ({ ...prev, [row.id]: e.target.value }))
                          }
                        >
                          <option value="">택배사</option>
                          {CARRIER_OPTIONS.map((carrier) => (
                            <option key={carrier} value={carrier}>
                              {carrier}
                            </option>
                          ))}
                        </AdminSelect>
                        <AdminInlineInput
                          aria-label={`${row.no} 운송장번호 입력`}
                          placeholder="운송장번호"
                          value={getTrackingDraft(row)}
                          onChange={(e) =>
                            setTrackingDrafts((prev) => ({ ...prev, [row.id]: e.target.value }))
                          }
                        />
                        <AdminTableActionButton
                          variant="dark"
                          disabled={pendingId === row.id}
                          onClick={() => handleShipAction(row)}
                        >
                          발송 처리
                        </AdminTableActionButton>
                      </div>
                    ) : (
                      <AdminTableActionButton
                        onClick={() =>
                          showToast('택배사 배송 조회는 실제 택배사 연동 후 사용할 수 있습니다.')
                        }
                      >
                        배송 조회
                      </AdminTableActionButton>
                    )}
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
        ※ 운송장 조회는 화면 확인을 위한 예시입니다. 실제 택배사 연동은 별도 개발이 필요합니다.
      </div>
    </>
  );
}

export { ShippingPageClient };
