'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { CheckBox } from '@/components/common/CheckBox';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/common/Dialog';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import {
  AdminEmptyState,
  AdminFilterTab,
  AdminFilterTabs,
  AdminFormActions,
  AdminFormField,
  AdminFormSection,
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
import { NOTICES_PATH } from '../../_components/nav-config';
import { deleteNoticeAction, setNoticePinnedAction, updatePolicyDocumentAction } from '../actions';
import type { NoticeListItem, PolicyDocument } from './types';

const PAGE_SIZE = 10;

type PinFilter = '전체' | '고정' | '일반';

const PIN_FILTERS: PinFilter[] = ['전체', '고정', '일반'];

type SortOption = 'latest' | 'oldest';

// docs/PRD.md 5.8절: 공지사항관리 메뉴는 공지사항 CRUD와 약관·정책 본문 수정을 함께 묶는다.
type NoticeMainTab = '공지사항' | '약관·정책';
const NOTICE_MAIN_TABS: NoticeMainTab[] = ['공지사항', '약관·정책'];

function todayAsDateString() {
  return new Date().toISOString().slice(0, 10);
}

type NoticesPageClientProps = {
  notices: NoticeListItem[];
  policies: PolicyDocument[];
};

function NoticesPageClient({ notices: initialNotices, policies: initialPolicies }: NoticesPageClientProps) {
  const { showToast } = useAdminToastContext();

  const [mainTab, setMainTab] = useState<NoticeMainTab>('공지사항');

  const [notices, setNotices] = useState<NoticeListItem[]>(initialNotices);

  useEffect(() => {
    setNotices(initialNotices);
  }, [initialNotices]);

  const [keyword, setKeyword] = useState('');
  const [pinFilter, setPinFilter] = useState<PinFilter>('전체');
  const [sortOption, setSortOption] = useState<SortOption>('latest');
  const [page, setPage] = useState(1);

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const [policies, setPolicies] = useState<PolicyDocument[]>(initialPolicies);

  useEffect(() => {
    setPolicies(initialPolicies);
  }, [initialPolicies]);

  const summary = useMemo(() => {
    const pinned = notices.filter((notice) => notice.isPinned).length;
    const thisMonthKey = todayAsDateString().slice(0, 7);
    const thisMonth = notices.filter((notice) => notice.createdAt.startsWith(thisMonthKey)).length;
    return { total: notices.length, pinned, thisMonth };
  }, [notices]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    const result = notices.filter((notice) => {
      if (pinFilter === '고정' && !notice.isPinned) return false;
      if (pinFilter === '일반' && notice.isPinned) return false;
      if (
        term &&
        !notice.title.toLowerCase().includes(term) &&
        !notice.content.toLowerCase().includes(term)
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
  }, [notices, keyword, pinFilter, sortOption]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const deleteTarget = notices.find((notice) => notice.id === deleteTargetId) ?? null;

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

  async function handleTogglePin(notice: NoticeListItem) {
    const nextPinned = !notice.isPinned;
    setNotices((prev) =>
      prev.map((item) => (item.id === notice.id ? { ...item, isPinned: nextPinned } : item))
    );
    showToast(nextPinned ? '상단에 고정되었습니다.' : '고정이 해제되었습니다.');

    try {
      await setNoticePinnedAction(notice.id, nextPinned);
    } catch {
      setNotices((prev) =>
        prev.map((item) => (item.id === notice.id ? { ...item, isPinned: notice.isPinned } : item))
      );
      showToast('처리 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setNotices((prev) => prev.filter((notice) => notice.id !== target.id));
    showToast('공지사항이 삭제되었습니다.');
    setDeleteTargetId(null);

    try {
      await deleteNoticeAction(target.id);
    } catch {
      setNotices((prev) => [...prev, target]);
      showToast('삭제 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  function handlePolicyFieldChange(
    id: PolicyDocument['id'],
    field: 'effectiveDate' | 'content',
    value: string
  ) {
    setPolicies((prev) =>
      prev.map((policy) => (policy.id === id ? { ...policy, [field]: value } : policy))
    );
  }

  async function handlePolicySave(id: PolicyDocument['id']) {
    const target = policies.find((policy) => policy.id === id);
    if (!target) return;
    if (!target.effectiveDate.trim() || !target.content.trim()) {
      showToast('시행일과 본문을 입력해 주세요.');
      return;
    }

    const prevPolicies = policies;
    setPolicies((prev) =>
      prev.map((policy) =>
        policy.id === id ? { ...policy, updatedAt: todayAsDateString() } : policy
      )
    );

    try {
      await updatePolicyDocumentAction(id, {
        effectiveDate: target.effectiveDate,
        content: target.content,
      });
      showToast(`${target.title}이(가) 저장되었습니다.`);
    } catch {
      setPolicies(prevPolicies);
      showToast('저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="공지사항관리"
        description="쇼핑몰에 노출되는 공지사항과 약관·정책 페이지를 관리합니다."
        actions={
          mainTab === '공지사항' ? (
            <Button size="small" nativeButton={false} render={<Link href={`${NOTICES_PATH}/new`} />}>
              + 공지 등록
            </Button>
          ) : undefined
        }
      />

      <AdminFilterTabs aria-label="공지사항관리 메뉴">
        {NOTICE_MAIN_TABS.map((item) => (
          <AdminFilterTab key={item} active={mainTab === item} onClick={() => setMainTab(item)}>
            {item}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      {mainTab === '약관·정책' ? (
        <div className="mt-4.25 flex flex-col gap-4.25">
          {policies.map((policy) => (
            <AdminFormSection
              key={policy.id}
              title={policy.title}
              description={`실제 연동 시 쇼핑몰 푸터·${policy.title} 페이지에 이 본문이 그대로 노출됩니다.`}
            >
              <div className="flex flex-col gap-4.5">
                <AdminFormField label="시행일" hint="YYYY-MM-DD 형식으로 입력하세요.">
                  <Input
                    size="small"
                    className="w-45"
                    value={policy.effectiveDate}
                    onChange={(event) =>
                      handlePolicyFieldChange(policy.id, 'effectiveDate', event.target.value)
                    }
                  />
                </AdminFormField>
                <AdminFormField label="본문" hint={`최근 수정일 ${policy.updatedAt}`}>
                  <Textarea
                    size="small"
                    className="min-h-56"
                    value={policy.content}
                    onChange={(event) =>
                      handlePolicyFieldChange(policy.id, 'content', event.target.value)
                    }
                  />
                </AdminFormField>
              </div>
              <AdminFormActions>
                <Button onClick={() => handlePolicySave(policy.id)}>저장</Button>
              </AdminFormActions>
            </AdminFormSection>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-4.25 mb-4.25 grid grid-cols-3 gap-2.5">
            <AdminSummaryCard label="전체 공지" value={`${summary.total}건`} />
            <AdminSummaryCard label="고정 공지" value={`${summary.pinned}건`} />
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
        <AdminListMeta label="공지사항 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>등록된 공지사항이 없습니다.</AdminEmptyState>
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
                    제목
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">등록일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">수정일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((notice) => (
                  <AdminTableRow key={notice.id}>
                    <AdminTableCell density="comfortable" className="text-center">
                      <CheckBox aria-label={`${notice.title} 선택`} size="medium" />
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      {notice.isPinned && <StatusBadge tone="primary">고정</StatusBadge>}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="font-medium text-gray-800">{notice.title}</span>
                        <span className="mt-0.75 line-clamp-1 text-sm text-gray-400">
                          {notice.content}
                        </span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {notice.createdAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {notice.updatedAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <div className="flex items-center gap-1.5">
                        <AdminTableActionButton onClick={() => handleTogglePin(notice)}>
                          {notice.isPinned ? '고정 해제' : '고정'}
                        </AdminTableActionButton>
                        <Link
                          href={`${NOTICES_PATH}/${notice.id}/edit`}
                          className={adminTableActionButtonVariants({})}
                        >
                          수정
                        </Link>
                        <AdminTableActionButton onClick={() => setDeleteTargetId(notice.id)}>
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
        </>
      )}

      <Dialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
      >
        <DialogContent className="w-full max-w-95">
          <DialogHeader
            title="공지사항을 삭제할까요?"
            description={deleteTarget ? `'${deleteTarget.title}' 공지가 삭제됩니다.` : undefined}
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

export { NoticesPageClient };
