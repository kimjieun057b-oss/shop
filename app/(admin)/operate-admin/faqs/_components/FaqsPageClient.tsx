'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/common/Dialog';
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
  AdminTableActionButton,
  AdminTableBody,
  AdminTableCell,
  AdminTableHead,
  AdminTableHeadCell,
  AdminTableRow,
  AdminToolbar,
  StatusBadge,
  adminTableActionButtonVariants,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { FAQS_PATH } from '../../_components/nav-config';
import { deleteFaqAction, setFaqPinnedAction } from '../actions';
import type { FaqListItem } from './types';

const PAGE_SIZE = 10;

type PinFilter = '전체' | '고정' | '일반';

const PIN_FILTERS: PinFilter[] = ['전체', '고정', '일반'];

type SortOption = 'latest' | 'oldest';

function todayAsDateString() {
  return new Date().toISOString().slice(0, 10);
}

type FaqsPageClientProps = {
  faqs: FaqListItem[];
};

function FaqsPageClient({ faqs: initialFaqs }: FaqsPageClientProps) {
  const { showToast } = useAdminToastContext();

  const [faqs, setFaqs] = useState<FaqListItem[]>(initialFaqs);

  useEffect(() => {
    setFaqs(initialFaqs);
  }, [initialFaqs]);
  const [keyword, setKeyword] = useState('');
  const [pinFilter, setPinFilter] = useState<PinFilter>('전체');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [page, setPage] = useState(1);

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const summary = useMemo(() => {
    const pinned = faqs.filter((faq) => faq.isPinned).length;
    const thisMonthKey = todayAsDateString().slice(0, 7);
    const thisMonth = faqs.filter((faq) => faq.createdAt.startsWith(thisMonthKey)).length;
    return { total: faqs.length, pinned, thisMonth };
  }, [faqs]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const result = faqs.filter((faq) => {
      if (pinFilter === '고정' && !faq.isPinned) return false;
      if (pinFilter === '일반' && faq.isPinned) return false;
      if (
        term &&
        !faq.title.toLowerCase().includes(term) &&
        !faq.content.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });

    return [...result].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return sortOption === 'oldest'
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt);
    });
  }, [faqs, keyword, pinFilter, sortOption]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const deleteTarget = faqs.find((faq) => faq.id === deleteTargetId) ?? null;

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setPinFilter('전체');
    setSortOption('latest');
    setPage(1);
  }

  async function handleTogglePin(faq: FaqListItem) {
    const nextPinned = !faq.isPinned;
    setFaqs((prev) =>
      prev.map((item) => (item.id === faq.id ? { ...item, isPinned: nextPinned } : item))
    );
    showToast(nextPinned ? '상단에 고정되었습니다.' : '고정이 해제되었습니다.');

    try {
      await setFaqPinnedAction(faq.id, nextPinned);
    } catch {
      setFaqs((prev) =>
        prev.map((item) => (item.id === faq.id ? { ...item, isPinned: faq.isPinned } : item))
      );
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setFaqs((prev) => prev.filter((faq) => faq.id !== target.id));
    showToast('FAQ가 삭제되었습니다.');
    setDeleteTargetId(null);

    try {
      await deleteFaqAction(target.id);
    } catch {
      setFaqs((prev) => [...prev, target]);
      showToast('삭제 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="FAQ관리"
        description="쇼핑몰에 노출되는 FAQ(문의게시판)를 관리합니다."
        actions={
          <Button size="small" nativeButton={false} render={<Link href={`${FAQS_PATH}/new`} />}>
            + FAQ 등록
          </Button>
        }
      />

      <div className="mt-4.25 mb-4.25 grid grid-cols-3 gap-2.5">
        <AdminSummaryCard label="전체 FAQ" value={`${summary.total}건`} />
        <AdminSummaryCard label="고정 FAQ" value={`${summary.pinned}건`} />
        <AdminSummaryCard label="이번 달 등록" value={`${summary.thisMonth}건`} />
      </div>

      <AdminFilterTabs aria-label="고정 여부 필터">
        {PIN_FILTERS.map((filter) => (
          <AdminFilterTab
            key={filter}
            active={pinFilter === filter}
            onClick={() => applyFilter(() => setPinFilter(filter))}
          >
            {filter}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="질문, 답변 검색"
              value={keyword}
              onChange={(event) => applyFilter(() => setKeyword(event.target.value))}
            />
            <AdminSelect
              aria-label="정렬 기준"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value as SortOption)}
            >
              <option value="latest">최신 등록순</option>
              <option value="oldest">오래된 등록순</option>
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
        <AdminListMeta label="FAQ 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>등록된 FAQ가 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-8.75 text-center">
                    <CheckBox aria-label="전체 선택" size="medium" />
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-15.5">
                    고정
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-[46%]">
                    질문
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">등록일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">수정일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((faq) => (
                  <AdminTableRow key={faq.id}>
                    <AdminTableCell density="comfortable" className="text-center">
                      <CheckBox aria-label={`${faq.title} 선택`} size="medium" />
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      {faq.isPinned && <StatusBadge tone="primary">고정</StatusBadge>}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="font-medium text-gray-800">{faq.title}</span>
                        <span className="mt-0.75 line-clamp-1 text-sm text-gray-400">
                          {faq.content}
                        </span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {faq.createdAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {faq.updatedAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <div className="flex items-center gap-1.5">
                        <AdminTableActionButton onClick={() => handleTogglePin(faq)}>
                          {faq.isPinned ? '고정 해제' : '고정'}
                        </AdminTableActionButton>
                        <Link
                          href={`${FAQS_PATH}/${faq.id}/edit`}
                          className={adminTableActionButtonVariants({})}
                        >
                          수정
                        </Link>
                        <AdminTableActionButton onClick={() => setDeleteTargetId(faq.id)}>
                          삭제
                        </AdminTableActionButton>
                      </div>
                    </AdminTableCell>
                  </AdminTableRow>
                ))}
              </AdminTableBody>
            </AdminTable>
          )}
        </AdminPanelBody>
        <AdminPagination page={safePage} totalPages={totalPages} onPageChange={setPage} />
      </AdminPanel>

      <Dialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <DialogContent className="w-full max-w-95">
          <DialogHeader
            title="FAQ를 삭제할까요?"
            description={deleteTarget ? `'${deleteTarget.title}' FAQ가 삭제됩니다.` : undefined}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTargetId(null)}>
              취소
            </Button>
            <Button onClick={handleDeleteConfirm}>삭제</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { FaqsPageClient };
