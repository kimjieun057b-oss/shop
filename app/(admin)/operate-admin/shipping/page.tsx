'use client';

import { useMemo, useState } from 'react';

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

import { useAdminToastContext } from '../_components/admin-toast-context';

type ShipStatus = '배송준비' | '배송중' | '배송완료';

type ShippingRow = {
  no: string;
  name: string;
  date: string;
  carrier: string;
  tracking: string;
  status: ShipStatus;
  product: string;
};

// 참고 HTML(shop-admin-dashboard-with-orders-shipping.html)의 shippingRows를 그대로 옮긴 값.
const SHIPPING_ROWS_INITIAL: ShippingRow[] = [
  { no: '20261209-00017', name: '이수민', date: '2026.12.09', carrier: 'CJ대한통운', tracking: '5891-2345-6789', status: '배송준비', product: '데일리 숄더백' },
  { no: '20261209-00016', name: '박지훈', date: '2026.12.09', carrier: '한진택배', tracking: '4210-9876-5432', status: '배송중', product: '컴포트 스니커즈' },
  { no: '20261209-00011', name: '김하늘', date: '2026.12.08', carrier: '롯데택배', tracking: '2480-1111-2222', status: '배송중', product: '베이직 라운드 니트' },
  { no: '20261209-00009', name: '오지민', date: '2026.12.08', carrier: 'CJ대한통운', tracking: '', status: '배송준비', product: '데일리 숄더백 외 1건' },
  { no: '20261208-00008', name: '강민준', date: '2026.12.07', carrier: '우체국택배', tracking: '6070-3333-4444', status: '배송완료', product: '컴포트 스니커즈' },
  { no: '20261208-00006', name: '이예린', date: '2026.12.07', carrier: 'CJ대한통운', tracking: '5891-5555-6666', status: '배송완료', product: '베이직 라운드 니트' },
];

const SHIP_STATUS_TONE: Record<ShipStatus, StatusBadgeTone> = {
  배송준비: 'primary',
  배송중: 'info',
  배송완료: 'success',
};

const SHIP_FILTER_TABS: Array<'전체' | ShipStatus> = ['전체', '배송준비', '배송중', '배송완료'];

const PAGE_SIZE = 5;

export default function ShippingPage() {
  const { showToast } = useAdminToastContext();
  const [rows, setRows] = useState<ShippingRow[]>(SHIPPING_ROWS_INITIAL);
  const [statusFilter, setStatusFilter] = useState<'전체' | ShipStatus>('전체');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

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

  const handleTrackingChange = (no: string, value: string) => {
    setRows((prev) => prev.map((row) => (row.no === no ? { ...row, tracking: value } : row)));
  };

  const handleShipAction = (no: string) => {
    const target = rows.find((row) => row.no === no);
    if (!target || target.tracking.trim().length === 0) {
      showToast('운송장번호를 입력해 주세요.');
      return;
    }
    setRows((prev) => prev.map((row) => (row.no === no ? { ...row, status: '배송중' } : row)));
    showToast('운송장번호가 입력되고 배송중으로 변경되었습니다.');
  };

  return (
    <>
      <AdminPageHeader
        title="배송관리"
        description="배송 준비 상품의 운송장 정보를 입력하고 배송 상태를 관리합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => showToast('배송 목록을 새로고침했습니다.')}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="배송 준비" value="8건" />
        <AdminSummaryCard label="배송중" value="6건" />
        <AdminSummaryCard label="배송완료" value="24건" />
        <AdminSummaryCard label="운송장 미입력" value="2건" tone="warning" />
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
              <option>CJ대한통운</option>
              <option>한진택배</option>
              <option>롯데택배</option>
              <option>우체국택배</option>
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
                  <AdminTableCell density="comfortable">{row.carrier}</AdminTableCell>
                  <AdminTableCell density="comfortable">
                    {row.tracking ? row.tracking : <span className="text-gray-300">미입력</span>}
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    <StatusBadge tone={SHIP_STATUS_TONE[row.status]}>{row.status}</StatusBadge>
                  </AdminTableCell>
                  <AdminTableCell density="comfortable">
                    {row.status === '배송준비' ? (
                      <div className="flex items-center gap-1.5">
                        <AdminInlineInput
                          aria-label={`${row.no} 운송장번호 입력`}
                          placeholder="운송장번호"
                          value={row.tracking}
                          onChange={(e) => handleTrackingChange(row.no, e.target.value)}
                        />
                        <AdminTableActionButton
                          variant="dark"
                          onClick={() => handleShipAction(row.no)}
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

      <div className="mt-5 text-right text-[11px] text-gray-400">
        ※ 배송 정보는 화면 확인을 위한 예시 데이터입니다. 실제 택배사 연동은 별도 개발이 필요합니다.
      </div>
    </>
  );
}
