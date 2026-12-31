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
import { POPUPS_PATH } from '../../_components/nav-config';
import { deletePopupAction, setPopupActiveAction } from '../actions';
import type { PopupListItem, PopupStatus } from './types';

const PAGE_SIZE = 10;

type StatusFilter = '전체' | PopupStatus;

const STATUS_FILTERS: StatusFilter[] = ['전체', '노출중', '노출예정', '노출종료', '중지'];

type SortOption = 'order' | 'latest';

function todayAsDateString() {
  return new Date().toISOString().slice(0, 10);
}

// 노출여부(isActive)와 노출기간을 함께 보고 실제 화면 노출 상태를 계산한다.
function getPopupStatus(popup: PopupListItem, today: string): PopupStatus {
  if (!popup.isActive) return '중지';
  if (today < popup.startDate) return '노출예정';
  if (today > popup.endDate) return '노출종료';
  return '노출중';
}

function statusTone(status: PopupStatus) {
  switch (status) {
    case '노출중':
      return 'success' as const;
    case '노출예정':
      return 'info' as const;
    case '노출종료':
      return 'neutral' as const;
    case '중지':
      return 'danger' as const;
  }
}

type PopupsPageClientProps = {
  popups: PopupListItem[];
};

function PopupsPageClient({ popups: initialPopups }: PopupsPageClientProps) {
  const { showToast } = useAdminToastContext();

  const [popups, setPopups] = useState<PopupListItem[]>(initialPopups);

  useEffect(() => {
    setPopups(initialPopups);
  }, [initialPopups]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('전체');
  const [sortOption, setSortOption] = useState<SortOption>('order');
  const [page, setPage] = useState(1);

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const today = todayAsDateString();

  const summary = useMemo(() => {
    const active = popups.filter((popup) => getPopupStatus(popup, today) === '노출중').length;
    const upcoming = popups.filter((popup) => getPopupStatus(popup, today) === '노출예정').length;
    return { total: popups.length, active, upcoming };
  }, [popups, today]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const result = popups.filter((popup) => {
      const status = getPopupStatus(popup, today);
      if (statusFilter !== '전체' && status !== statusFilter) return false;
      if (term && !popup.title.toLowerCase().includes(term)) return false;
      return true;
    });

    return [...result].sort((a, b) => {
      if (sortOption === 'order') return a.sortOrder - b.sortOrder;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [popups, keyword, statusFilter, sortOption, today]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const deleteTarget = popups.find((popup) => popup.id === deleteTargetId) ?? null;

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setStatusFilter('전체');
    setSortOption('order');
    setPage(1);
  }

  async function handleToggleActive(popup: PopupListItem) {
    const nextActive = !popup.isActive;
    setPopups((prev) =>
      prev.map((item) => (item.id === popup.id ? { ...item, isActive: nextActive } : item))
    );
    showToast(nextActive ? '팝업이 다시 노출됩니다.' : '팝업 노출이 중지되었습니다.');

    try {
      await setPopupActiveAction(popup.id, nextActive);
    } catch {
      setPopups((prev) =>
        prev.map((item) => (item.id === popup.id ? { ...item, isActive: popup.isActive } : item))
      );
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setPopups((prev) => prev.filter((popup) => popup.id !== target.id));
    showToast('팝업이 삭제되었습니다.');
    setDeleteTargetId(null);

    try {
      await deletePopupAction(target.id);
    } catch {
      setPopups((prev) => [...prev, target]);
      showToast('삭제 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="팝업관리"
        description="쇼핑몰 접속 시 노출되는 레이어 팝업을 등록·관리합니다."
        actions={
          <Button size="small" nativeButton={false} render={<Link href={`${POPUPS_PATH}/new`} />}>
            + 팝업 등록
          </Button>
        }
      />

      <div className="mt-4.25 mb-4.25 grid grid-cols-3 gap-2.5">
        <AdminSummaryCard label="전체 팝업" value={`${summary.total}건`} />
        <AdminSummaryCard label="노출중" value={`${summary.active}건`} />
        <AdminSummaryCard label="노출예정" value={`${summary.upcoming}건`} />
      </div>

      <AdminFilterTabs aria-label="노출 상태 필터">
        {STATUS_FILTERS.map((filter) => (
          <AdminFilterTab
            key={filter}
            active={statusFilter === filter}
            onClick={() => applyFilter(() => setStatusFilter(filter))}
          >
            {filter}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="팝업 제목 검색"
              value={keyword}
              onChange={(event) => applyFilter(() => setKeyword(event.target.value))}
            />
            <AdminSelect
              aria-label="정렬 기준"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value as SortOption)}
            >
              <option value="order">노출순서순</option>
              <option value="latest">최신 등록순</option>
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
        <AdminListMeta label="팝업 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>등록된 팝업이 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-8.75 text-center">
                    <CheckBox aria-label="전체 선택" size="medium" />
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-15.5">
                    순서
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-20">
                    상태
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-[40%]">
                    제목
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">노출기간</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((popup) => {
                  const status = getPopupStatus(popup, today);
                  return (
                    <AdminTableRow key={popup.id}>
                      <AdminTableCell density="comfortable" className="text-center">
                        <CheckBox aria-label={`${popup.title} 선택`} size="medium" />
                      </AdminTableCell>
                      <AdminTableCell density="comfortable" className="text-gray-500">
                        {popup.sortOrder}
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <StatusBadge tone={statusTone(status)}>{status}</StatusBadge>
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <span className="flex flex-col">
                          <span className="font-medium text-gray-800">{popup.title}</span>
                          {popup.linkUrl && (
                            <span className="mt-0.75 line-clamp-1 text-sm text-gray-400">
                              {popup.linkUrl}
                            </span>
                          )}
                        </span>
                      </AdminTableCell>
                      <AdminTableCell density="comfortable" className="text-gray-500">
                        {popup.startDate} ~ {popup.endDate}
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <div className="flex items-center gap-1.5">
                          <AdminTableActionButton onClick={() => handleToggleActive(popup)}>
                            {popup.isActive ? '중지' : '재개'}
                          </AdminTableActionButton>
                          <Link
                            href={`${POPUPS_PATH}/${popup.id}/edit`}
                            className={adminTableActionButtonVariants({})}
                          >
                            수정
                          </Link>
                          <AdminTableActionButton onClick={() => setDeleteTargetId(popup.id)}>
                            삭제
                          </AdminTableActionButton>
                        </div>
                      </AdminTableCell>
                    </AdminTableRow>
                  );
                })}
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
            title="팝업을 삭제할까요?"
            description={deleteTarget ? `'${deleteTarget.title}' 팝업이 삭제됩니다.` : undefined}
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

export { PopupsPageClient };
