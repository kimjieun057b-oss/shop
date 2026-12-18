'use client';

import Image from 'next/image';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  AdminPageHeader,
  AdminPanel,
  AdminPanelBody,
  AdminPanelHeader,
  AdminPanelMoreLink,
  AdminTable,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  MetricCard,
  OperationStatusItem,
  OperationStatusList,
  ProductNameCell,
  SalesTrendChart,
  StatusBadge,
  adminTableAmountClassName,
  adminTableOrderNoClassName,
  type SalesPeriodDatum,
  type StatusBadgeTone,
} from '@/components/domain/admin';
import { cn } from '@/lib/utils';

import { useAdminToastContext } from './_components/admin-toast-context';
import { CS_PATH, ORDERS_PATH, PRODUCTS_PATH, SHIPPING_PATH } from './_components/nav-config';

// docs/page-design/shop-admin-dashboard-demo.html의 salesPeriods를 그대로 옮긴 값.
const SALES_DATA: SalesPeriodDatum[] = [
  {
    period: 7,
    label: '최근 7일',
    total: '₩6,840,000',
    average: '₩977,143',
    change: '+12.5%',
    compare: '이전 7일 대비 매출이 증가했습니다.',
    points: [
      { label: '12.03', value: 740 },
      { label: '12.04', value: 560 },
      { label: '12.05', value: 910 },
      { label: '12.06', value: 690 },
      { label: '12.07', value: 1160 },
      { label: '12.08', value: 980 },
      { label: '12.09', value: 1280 },
    ],
  },
  {
    period: 30,
    label: '최근 30일',
    total: '₩24,360,000',
    average: '₩812,000',
    change: '+8.2%',
    compare: '이전 30일 대비 매출이 증가했습니다.',
    points: [
      { label: '11.10', value: 520 },
      { label: '11.15', value: 760 },
      { label: '11.20', value: 610 },
      { label: '11.25', value: 980 },
      { label: '11.30', value: 820 },
      { label: '12.04', value: 1090 },
      { label: '12.09', value: 1280 },
    ],
  },
];

type OrderStatus = '결제완료' | '배송준비' | '배송중' | '취소환불';

type RecentOrder = {
  no: string;
  buyer: string;
  date: string;
  amount: string;
  status: OrderStatus;
};

const RECENT_ORDERS: RecentOrder[] = [
  { no: '20261209-00018', buyer: '김지현', date: '12.09 14:32', amount: '₩79,000', status: '결제완료' },
  { no: '20261209-00017', buyer: '이수민', date: '12.09 13:50', amount: '₩129,000', status: '배송준비' },
  { no: '20261209-00016', buyer: '박지훈', date: '12.09 13:24', amount: '₩59,000', status: '배송중' },
  { no: '20261209-00015', buyer: '최서연', date: '12.09 12:17', amount: '₩89,000', status: '결제완료' },
];

const ORDER_STATUS_TONE: Record<OrderStatus, StatusBadgeTone> = {
  결제완료: 'success',
  배송준비: 'primary',
  배송중: 'info',
  취소환불: 'danger',
};

type RecentProduct = {
  thumbnail: string;
  name: string;
  amount: string;
  stock: number;
  status: string;
  registeredAt: string;
};

const RECENT_PRODUCTS: RecentProduct[] = [
  { thumbnail: '🧥', name: '베이직 라운드 니트', amount: '₩49,000', stock: 120, status: '진열중', registeredAt: '2026.12.09' },
  { thumbnail: '👜', name: '데일리 숄더백', amount: '₩79,000', stock: 85, status: '진열중', registeredAt: '2026.12.08' },
  { thumbnail: '👟', name: '컴포트 스니커즈', amount: '₩89,000', stock: 3, status: '진열중', registeredAt: '2026.12.07' },
];

export default function OperateAdminDashboardPage() {
  const [salesPeriod, setSalesPeriod] = useState(7);
  const { showToast } = useAdminToastContext();

  return (
    <>
      <AdminPageHeader
        title="대시보드"
        description="브랜드 스토어의 운영 현황을 한눈에 확인할 수 있습니다."
        actions={
          <>
            <Button
              variant="outline"
              size="small"
              onClick={() =>
                showToast('현재 데모는 오늘 기준 예시 데이터를 표시합니다.')
              }
            >
              ▦ 오늘 · 2026.12.09
              <Image src="/icons/chevron-down.svg" alt="" width={16} height={16} aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="small"
              onClick={() => showToast('화면이 새로고침되었습니다.')}
            >
              ↻ 새로고침
            </Button>
          </>
        }
      />

      <div className="mb-6.5 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <MetricCard
          label="오늘 매출"
          value="₩1,280,000"
          footnote={
            <>
              전일 대비{' '}
              <span className="font-semibold text-primary">12.5% ↑</span>
            </>
          }
        />
        <MetricCard
          label="오늘 주문"
          value="18"
          unit="건"
          footnote={
            <>
              전일 대비{' '}
              <span className="font-semibold text-primary">6.3% ↑</span>
            </>
          }
        />
        <MetricCard label="신규 회원" value="12" unit="명" footnote="오늘 가입한 회원" />
        <MetricCard label="처리 대기 문의" value="5" unit="건" footnote="답변이 필요한 문의" />
      </div>

      <div className="mb-4.25">
        <SalesTrendChart
          data={SALES_DATA}
          activePeriod={salesPeriod}
          onPeriodChange={setSalesPeriod}
        />
      </div>

      <div className="mb-4.25 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]">
        <AdminPanel>
          <AdminPanelHeader
            title="최근 주문"
            rightSlot={
              <AdminPanelMoreLink href={ORDERS_PATH}>
                전체 주문 보기　›
              </AdminPanelMoreLink>
            }
          />
          <AdminPanelBody>
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell>주문번호</AdminTableHeadCell>
                  <AdminTableHeadCell>주문자</AdminTableHeadCell>
                  <AdminTableHeadCell>주문일</AdminTableHeadCell>
                  <AdminTableHeadCell>결제금액</AdminTableHeadCell>
                  <AdminTableHeadCell>주문상태</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {RECENT_ORDERS.map((order) => (
                  <AdminTableRow key={order.no}>
                    <AdminTableCell className={adminTableOrderNoClassName}>
                      {order.no}
                    </AdminTableCell>
                    <AdminTableCell>{order.buyer}</AdminTableCell>
                    <AdminTableCell>{order.date}</AdminTableCell>
                    <AdminTableCell className={adminTableAmountClassName}>
                      {order.amount}
                    </AdminTableCell>
                    <AdminTableCell>
                      <StatusBadge tone={ORDER_STATUS_TONE[order.status]}>
                        {order.status}
                      </StatusBadge>
                    </AdminTableCell>
                  </AdminTableRow>
                ))}
              </AdminTableBody>
            </AdminTable>
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="운영 현황"
            rightSlot={<span className="text-sm text-gray-400">확인 필요 업무</span>}
          />
          <OperationStatusList>
            <OperationStatusItem icon="▱" label="배송 준비" count="8건" href={SHIPPING_PATH} />
            <OperationStatusItem
              icon="↶"
              label="취소·환불 요청"
              count="2건"
              href={ORDERS_PATH}
            />
            <OperationStatusItem icon="▢" label="미답변 문의" count="5건" href={CS_PATH} />
          </OperationStatusList>
        </AdminPanel>
      </div>

      <AdminPanel>
        <AdminPanelHeader
          title="최근 등록 상품"
          rightSlot={
            <AdminPanelMoreLink href={PRODUCTS_PATH}>
              상품 관리　›
            </AdminPanelMoreLink>
          }
        />
        <AdminPanelBody>
          <AdminTable>
            <AdminTableHead>
              <AdminTableRow>
                <AdminTableHeadCell className="w-[43%]">상품명</AdminTableHeadCell>
                <AdminTableHeadCell>판매가</AdminTableHeadCell>
                <AdminTableHeadCell>재고</AdminTableHeadCell>
                <AdminTableHeadCell>진열 상태</AdminTableHeadCell>
                <AdminTableHeadCell>등록일</AdminTableHeadCell>
              </AdminTableRow>
            </AdminTableHead>
            <AdminTableBody>
              {RECENT_PRODUCTS.map((product) => (
                <AdminTableRow key={product.name}>
                  <AdminTableCell>
                    <ProductNameCell thumbnail={product.thumbnail} name={product.name} />
                  </AdminTableCell>
                  <AdminTableCell className={adminTableAmountClassName}>
                    {product.amount}
                  </AdminTableCell>
                  <AdminTableCell
                    className={cn(
                      product.stock <= 5
                        ? 'font-semibold text-system-alert'
                        : 'text-gray-600'
                    )}
                  >
                    {product.stock}개
                  </AdminTableCell>
                  <AdminTableCell>
                    <StatusBadge tone="success">{product.status}</StatusBadge>
                  </AdminTableCell>
                  <AdminTableCell>{product.registeredAt}</AdminTableCell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
        </AdminPanelBody>
      </AdminPanel>

      <div className="mt-5 text-right text-sm text-gray-400">
        ※ 화면 내 주문·매출·상품 정보는 UI 확인을 위한 예시 데이터입니다.
      </div>
    </>
  );
}
