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
import { EVENTS_PATH } from '../../_components/nav-config';
import { deleteEventAction, setEventVisibleAction } from '../actions';
import type { EventListItem, EventProgress } from './types';

const PAGE_SIZE = 10;

type ProgressFilter = '전체' | EventProgress;

const PROGRESS_FILTERS: ProgressFilter[] = ['전체', '진행중', '진행예정', '종료'];

type SortOption = 'latest' | 'oldest';

function todayAsDateString() {
  return new Date().toISOString().slice(0, 10);
}

function getEventProgress(event: EventListItem, today: string): EventProgress {
  if (today < event.startDate) return '진행예정';
  if (today > event.endDate) return '종료';
  return '진행중';
}

function progressTone(progress: EventProgress) {
  switch (progress) {
    case '진행중':
      return 'success' as const;
    case '진행예정':
      return 'info' as const;
    case '종료':
      return 'neutral' as const;
  }
}

type EventsPageClientProps = {
  events: EventListItem[];
};

function EventsPageClient({ events: initialEvents }: EventsPageClientProps) {
  const { showToast } = useAdminToastContext();

  const [events, setEvents] = useState<EventListItem[]>(initialEvents);

  useEffect(() => {
    setEvents(initialEvents);
  }, [initialEvents]);
  const [keyword, setKeyword] = useState('');
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>('전체');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [page, setPage] = useState(1);

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const today = todayAsDateString();

  const summary = useMemo(() => {
    const ongoing = events.filter((event) => getEventProgress(event, today) === '진행중').length;
    const upcoming = events.filter((event) => getEventProgress(event, today) === '진행예정').length;
    return { total: events.length, ongoing, upcoming };
  }, [events, today]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const result = events.filter((event) => {
      const progress = getEventProgress(event, today);
      if (progressFilter !== '전체' && progress !== progressFilter) return false;
      if (
        term &&
        !event.title.toLowerCase().includes(term) &&
        !event.content.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });

    return [...result].sort((a, b) =>
      sortOption === 'oldest'
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt)
    );
  }, [events, keyword, progressFilter, sortOption, today]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const deleteTarget = events.find((event) => event.id === deleteTargetId) ?? null;

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setProgressFilter('전체');
    setSortOption('latest');
    setPage(1);
  }

  async function handleToggleVisible(event: EventListItem) {
    const nextVisible = !event.isVisible;
    setEvents((prev) =>
      prev.map((item) => (item.id === event.id ? { ...item, isVisible: nextVisible } : item))
    );
    showToast(nextVisible ? '이벤트가 다시 노출됩니다.' : '이벤트가 숨김 처리되었습니다.');

    try {
      await setEventVisibleAction(event.id, nextVisible);
    } catch {
      setEvents((prev) =>
        prev.map((item) => (item.id === event.id ? { ...item, isVisible: event.isVisible } : item))
      );
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setEvents((prev) => prev.filter((event) => event.id !== target.id));
    showToast('이벤트가 삭제되었습니다.');
    setDeleteTargetId(null);

    try {
      await deleteEventAction(target.id);
    } catch {
      setEvents((prev) => [...prev, target]);
      showToast('삭제 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="이벤트관리"
        description="쇼핑몰에 노출되는 이벤트 게시물을 등록·관리합니다."
        actions={
          <Button size="small" nativeButton={false} render={<Link href={`${EVENTS_PATH}/new`} />}>
            + 이벤트 등록
          </Button>
        }
      />

      <div className="mt-4.25 mb-4.25 grid grid-cols-3 gap-2.5">
        <AdminSummaryCard label="전체 이벤트" value={`${summary.total}건`} />
        <AdminSummaryCard label="진행중" value={`${summary.ongoing}건`} />
        <AdminSummaryCard label="진행예정" value={`${summary.upcoming}건`} />
      </div>

      <AdminFilterTabs aria-label="진행 상태 필터">
        {PROGRESS_FILTERS.map((filter) => (
          <AdminFilterTab
            key={filter}
            active={progressFilter === filter}
            onClick={() => applyFilter(() => setProgressFilter(filter))}
          >
            {filter}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="제목, 내용 검색"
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
        <AdminListMeta label="이벤트 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>등록된 이벤트가 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-8.75 text-center">
                    <CheckBox aria-label="전체 선택" size="medium" />
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-20">
                    진행상태
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-20">
                    노출여부
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-[38%]">
                    제목
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">진행기간</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((event) => {
                  const progress = getEventProgress(event, today);
                  return (
                    <AdminTableRow key={event.id}>
                      <AdminTableCell density="comfortable" className="text-center">
                        <CheckBox aria-label={`${event.title} 선택`} size="medium" />
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <StatusBadge tone={progressTone(progress)}>{progress}</StatusBadge>
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <StatusBadge tone={event.isVisible ? 'primary' : 'neutral'}>
                          {event.isVisible ? '노출' : '숨김'}
                        </StatusBadge>
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <span className="flex flex-col">
                          <span className="font-medium text-gray-800">{event.title}</span>
                          <span className="mt-0.75 line-clamp-1 text-sm text-gray-400">
                            {event.content}
                          </span>
                        </span>
                      </AdminTableCell>
                      <AdminTableCell density="comfortable" className="text-gray-500">
                        {event.startDate} ~ {event.endDate}
                      </AdminTableCell>
                      <AdminTableCell density="comfortable">
                        <div className="flex items-center gap-1.5">
                          <AdminTableActionButton onClick={() => handleToggleVisible(event)}>
                            {event.isVisible ? '숨김' : '노출'}
                          </AdminTableActionButton>
                          <Link
                            href={`${EVENTS_PATH}/${event.id}/edit`}
                            className={adminTableActionButtonVariants({})}
                          >
                            수정
                          </Link>
                          <AdminTableActionButton onClick={() => setDeleteTargetId(event.id)}>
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
            title="이벤트를 삭제할까요?"
            description={deleteTarget ? `'${deleteTarget.title}' 이벤트가 삭제됩니다.` : undefined}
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

export { EventsPageClient };
