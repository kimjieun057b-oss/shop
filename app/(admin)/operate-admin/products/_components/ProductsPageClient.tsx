'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminListMeta,
  AdminPageHeader,
  AdminPagination,
  AdminPanel,
  AdminPanelBody,
  AdminSearchInput,
  AdminSelect,
  AdminSummaryCard,
  AdminTable,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  AdminToolbar,
  ProductNameCell,
  StatusBadge,
  adminTableAmountClassName,
  adminTableActionButtonVariants,
  type StatusBadgeTone,
} from '@/components/domain/admin';
import { cn } from '@/lib/utils';

import { PRODUCTS_PATH } from '../../_components/nav-config';
import { GENDER_LABEL, STATUS_LABEL } from './constants';
import type { CategoryOption, ProductGender, ProductListItem, ProductStatus } from './types';

const PAGE_SIZE = 20;
const LOW_STOCK_THRESHOLD = 100;

const STATUS_TONE: Record<ProductStatus, StatusBadgeTone> = {
  진열: 'success',
  숨김: 'neutral',
};

type StatusFilter = '전체' | ProductStatus;

const STATUS_FILTERS: StatusFilter[] = ['전체', '진열', '숨김'];

type ProductsPageClientProps = {
  products: ProductListItem[];
  categories: CategoryOption[];
};

function formatPrice(value: number) {
  return `₩${value.toLocaleString('ko-KR')}`;
}

function ProductsPageClient({ products, categories }: ProductsPageClientProps) {
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | 'all'>('all');
  const [gender, setGender] = useState<ProductGender | 'all'>('all'); // INDUSTRY-SPECIFIC
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('전체');
  const [page, setPage] = useState(1);

  const summary = useMemo(() => {
    const visible = products.filter((product) => product.status === '진열').length;
    const lowStock = products.filter((product) => product.stock < LOW_STOCK_THRESHOLD).length;
    return {
      total: products.length,
      visible,
      hidden: products.length - visible,
      lowStock,
    };
  }, [products]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    return products.filter((product) => {
      if (statusFilter !== '전체' && product.status !== statusFilter) return false;
      if (categoryId !== 'all' && product.categoryId !== categoryId) return false;
      if (gender !== 'all' && product.gender !== gender) return false; // INDUSTRY-SPECIFIC
      if (
        term &&
        !product.name.toLowerCase().includes(term) &&
        !product.sku.toLowerCase().includes(term) &&
        !product.brand.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [products, keyword, categoryId, gender, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setCategoryId('all');
    setGender('all');
    setStatusFilter('전체');
    setPage(1);
  }

  return (
    <>
      <AdminPageHeader
        title="상품관리"
        description="등록된 상품을 검색하고 진열 상태와 재고를 확인할 수 있습니다."
        actions={
          <Button size="small" nativeButton={false} render={<Link href={`${PRODUCTS_PATH}/new`} />}>
            + 상품 등록
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        <AdminSummaryCard label="전체 상품" value={`${summary.total}개`} />
        <AdminSummaryCard label="진열중" value={`${summary.visible}개`} />
        <AdminSummaryCard
          label="숨김"
          value={`${summary.hidden}개`}
          tone={summary.hidden > 0 ? 'warning' : 'default'}
        />
        <AdminSummaryCard
          label="재고 주의"
          value={`${summary.lowStock}개`}
          tone={summary.lowStock > 0 ? 'danger' : 'default'}
        />
      </div>

      <AdminFilterTabs>
        {STATUS_FILTERS.map((status) => (
          <AdminFilterTab
            key={status}
            active={statusFilter === status}
            onClick={() => applyFilter(() => setStatusFilter(status))}
          >
            {status === '전체' ? '전체' : STATUS_LABEL[status]}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="상품명, SKU, 브랜드 검색"
              value={keyword}
              onChange={(event) => applyFilter(() => setKeyword(event.target.value))}
            />
            <AdminSelect
              value={categoryId === 'all' ? 'all' : String(categoryId)}
              onChange={(event) =>
                applyFilter(() =>
                  setCategoryId(event.target.value === 'all' ? 'all' : Number(event.target.value))
                )
              }
            >
              <option value="all">전체 카테고리</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </AdminSelect>
            {/* INDUSTRY-SPECIFIC: 성별 필터. 다른 업종으로 교체 시 이 셀렉트 전체를 제거하거나 교체. */}
            <AdminSelect
              value={gender}
              onChange={(event) =>
                applyFilter(() => setGender(event.target.value as ProductGender | 'all'))
              }
            >
              <option value="all">전체 성별</option>
              {Object.entries(GENDER_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </AdminSelect>
          </>
        }
        right={
          <Button variant="outline" size="small" onClick={handleReset}>
            필터 초기화
          </Button>
        }
      />

      <AdminPanel>
        <AdminListMeta label="상품 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>조건에 맞는 상품이 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-[30%]">상품명</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">카테고리</AdminTableHeadCell>
                  {/* INDUSTRY-SPECIFIC */}
                  <AdminTableHeadCell density="comfortable">성별</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">판매가</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">재고</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">진열 상태</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">등록일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((product) => (
                  <AdminTableRow key={product.id}>
                    <AdminTableCell density="comfortable">
                      <ProductNameCell
                        thumbnail={
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            className="size-8.5 rounded object-cover"
                          />
                        }
                        name={
                          <span className="flex flex-col">
                            <span>{product.name}</span>
                            {/* INDUSTRY-SPECIFIC: brand 표시. 업종에 따라 author 등 다른 필드로 교체 */}
                            <span className="text-sm font-normal text-gray-400">
                              {product.brand} · {product.sku}
                            </span>
                          </span>
                        }
                      />
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">{product.categoryName}</AdminTableCell>
                    {/* INDUSTRY-SPECIFIC */}
                    <AdminTableCell density="comfortable">{GENDER_LABEL[product.gender]}</AdminTableCell>
                    <AdminTableCell density="comfortable" className={adminTableAmountClassName}>
                      {product.discountPrice != null ? (
                        <span className="flex flex-col">
                          <span className="text-sm font-normal text-gray-400 line-through">
                            {formatPrice(product.price)}
                          </span>
                          <span>
                            {formatPrice(product.discountPrice)}
                            <span className="ml-1 font-semibold text-system-alert">
                              -{product.discountRate}%
                            </span>
                          </span>
                        </span>
                      ) : (
                        formatPrice(product.price)
                      )}
                    </AdminTableCell>
                    <AdminTableCell
                      density="comfortable"
                      className={cn(
                        product.stock < LOW_STOCK_THRESHOLD
                          ? 'font-semibold text-system-alert'
                          : 'text-gray-600'
                      )}
                    >
                      {product.stock.toLocaleString('ko-KR')}개
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={STATUS_TONE[product.status]}>
                        {STATUS_LABEL[product.status]}
                      </StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">{product.createdAt}</AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <Link
                        href={`${PRODUCTS_PATH}/${product.id}/edit`}
                        className={adminTableActionButtonVariants({})}
                      >
                        수정
                      </Link>
                    </AdminTableCell>
                  </AdminTableRow>
                ))}
              </AdminTableBody>
            </AdminTable>
          )}
        </AdminPanelBody>
        <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
      </AdminPanel>

      <div className="mt-5 text-right text-sm text-gray-400">
        ※ data/products.json 기준 상품 데이터이며, 실제 연동 전 UI 확인용입니다.
      </div>
    </>
  );
}

export { ProductsPageClient };
