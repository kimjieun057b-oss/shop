'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  AdminEmptyState,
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
import type { DashboardSummary } from '@/lib/db/dashboard';
import type { RecentOrderSummary, TopSellingProduct } from '@/lib/db/orders';
import type { DashboardRecentProduct } from '@/lib/db/products';
import { cn } from '@/lib/utils';

import { STATUS_LABEL } from '../products/_components/constants';
import type { ProductStatus } from '../products/_components/types';
import type { OrderStatus } from '../orders/_components/types';
import { useAdminToastContext } from './admin-toast-context';
import { CS_PATH, ORDERS_PATH, PRODUCTS_PATH, SHIPPING_PATH } from './nav-config';

// 참고: orders/_components/OrdersPageClient의 ORDER_STATUS_TONE과 동일한 매핑.
const ORDER_STATUS_TONE: Record<OrderStatus, StatusBadgeTone> = {
  결제완료: 'success',
  배송준비: 'primary',
  배송중: 'info',
  배송완료: 'success',
  취소요청: 'danger',
  환불완료: 'success',
};

const PRODUCT_STATUS_TONE: Record<ProductStatus, StatusBadgeTone> = {
  진열: 'success',
  숨김: 'neutral',
};

// 전일 대비 증감률 뱃지. rate가 null이면(전일 집계가 0이라 비교 불가) "집계 없음"으로 표시한다.
function ChangeFootnote({ rate }: { rate: number | null }) {
  if (rate === null) {
    return <span className="text-gray-400">전일 집계 없음</span>;
  }
  if (rate === 0) {
    return (
      <>
        전일 대비 <span className="font-semibold text-gray-500">변동 없음</span>
      </>
    );
  }

  const isUp = rate > 0;
  return (
    <>
      전일 대비{' '}
      <span className={cn('font-semibold', isUp ? 'text-primary' : 'text-system-alert')}>
        {Math.abs(rate)}% {isUp ? '↑' : '↓'}
      </span>
    </>
  );
}

function todayLabel(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

type DashboardPageClientProps = {
  summary: DashboardSummary;
  salesData: SalesPeriodDatum[];
  recentOrders: RecentOrderSummary[];
  recentProducts: DashboardRecentProduct[];
  topProducts: TopSellingProduct[];
};

export function DashboardPageClient({
  summary,
  salesData,
  recentOrders,
  recentProducts,
  topProducts,
}: DashboardPageClientProps) {
  const [salesPeriod, setSalesPeriod] = useState(7);
  const { showToast } = useAdminToastContext();
  const router = useRouter();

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
              onClick={() => showToast('날짜 범위 선택 기능은 준비 중입니다.')}
            >
              ▦ 오늘 · {todayLabel()}
              <Image src="/icons/chevron-down.svg" alt="" width={16} height={16} aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="small"
              onClick={() => {
                router.refresh();
                showToast('최신 데이터로 새로고침했습니다.');
              }}
            >
              ↻ 새로고침
            </Button>
          </>
        }
      />

      <div className="mb-6.5 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <MetricCard
          label="오늘 매출"
          value={summary.todaySales}
          footnote={<ChangeFootnote rate={summary.todaySalesChangeRate} />}
        />
        <MetricCard
          label="오늘 주문"
          value={String(summary.todayOrders)}
          unit="건"
          footnote={<ChangeFootnote rate={summary.todayOrdersChangeRate} />}
        />
        <MetricCard
          label="신규 회원"
          value={String(summary.newMembers)}
          unit="명"
          footnote="오늘 가입한 회원"
        />
        <MetricCard
          label="처리 대기 문의"
          value={String(summary.pendingInquiries)}
          unit="건"
          footnote="답변이 필요한 문의"
        />
      </div>

      <div className="mb-4.25">
        <SalesTrendChart
          data={salesData}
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
            {recentOrders.length === 0 ? (
              <AdminEmptyState>아직 접수된 주문이 없습니다.</AdminEmptyState>
            ) : (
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
                  {recentOrders.map((order) => (
                    <AdminTableRow key={order.id}>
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
            )}
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="운영 현황"
            rightSlot={<span className="text-sm text-gray-400">확인 필요 업무</span>}
          />
          <OperationStatusList>
            <OperationStatusItem
              icon="▱"
              label="배송 준비"
              count={`${summary.shippingPendingCount}건`}
              href={SHIPPING_PATH}
            />
            <OperationStatusItem
              icon="↶"
              label="취소·환불 요청"
              count={`${summary.cancelRequestCount}건`}
              href={ORDERS_PATH}
            />
            <OperationStatusItem
              icon="▢"
              label="미답변 문의"
              count={`${summary.pendingInquiries}건`}
              href={CS_PATH}
            />
          </OperationStatusList>
        </AdminPanel>
      </div>

      <div className="mb-4.25 grid grid-cols-1 gap-4 lg:grid-cols-2">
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
            {recentProducts.length === 0 ? (
              <AdminEmptyState>등록된 상품이 없습니다.</AdminEmptyState>
            ) : (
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
                  {recentProducts.map((product) => (
                    <AdminTableRow key={product.id}>
                      <AdminTableCell>
                        <ProductNameCell
                          thumbnail={
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.thumbnailUrl}
                              alt={product.name}
                              className="size-8.5 rounded object-cover"
                            />
                          }
                          name={product.name}
                        />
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
                        <StatusBadge tone={PRODUCT_STATUS_TONE[product.status]}>
                          {STATUS_LABEL[product.status]}
                        </StatusBadge>
                      </AdminTableCell>
                      <AdminTableCell>{product.registeredAt}</AdminTableCell>
                    </AdminTableRow>
                  ))}
                </AdminTableBody>
              </AdminTable>
            )}
          </AdminPanelBody>
        </AdminPanel>

        <AdminPanel>
          <AdminPanelHeader
            title="이번달 인기 매출 상품"
            rightSlot={
              <AdminPanelMoreLink href={PRODUCTS_PATH}>
                상품 관리　›
              </AdminPanelMoreLink>
            }
          />
          <AdminPanelBody>
            {topProducts.length === 0 ? (
              <AdminEmptyState>이번달 판매된 상품이 아직 없습니다.</AdminEmptyState>
            ) : (
              <AdminTable>
                <AdminTableHead>
                  <AdminTableRow>
                    <AdminTableHeadCell className="w-10">순위</AdminTableHeadCell>
                    <AdminTableHeadCell className="w-[40%]">상품명</AdminTableHeadCell>
                    <AdminTableHeadCell>판매수량</AdminTableHeadCell>
                    <AdminTableHeadCell>매출액</AdminTableHeadCell>
                  </AdminTableRow>
                </AdminTableHead>
                <AdminTableBody>
                  {topProducts.map((product, index) => (
                    <AdminTableRow key={product.productId}>
                      <AdminTableCell className="font-semibold text-gray-700">
                        {index + 1}
                      </AdminTableCell>
                      <AdminTableCell>
                        <ProductNameCell
                          thumbnail={
                            product.thumbnailUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.thumbnailUrl}
                                alt={product.name}
                                className="size-8.5 rounded object-cover"
                              />
                            ) : undefined
                          }
                          name={product.name}
                        />
                      </AdminTableCell>
                      <AdminTableCell>{product.quantity}개</AdminTableCell>
                      <AdminTableCell className={adminTableAmountClassName}>
                        {product.revenue}
                      </AdminTableCell>
                    </AdminTableRow>
                  ))}
                </AdminTableBody>
              </AdminTable>
            )}
          </AdminPanelBody>
        </AdminPanel>
      </div>
    </>
  );
}
