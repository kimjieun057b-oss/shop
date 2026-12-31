'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/common/Dialog';
import { Textarea } from '@/components/common/Textarea';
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
  type StatusBadgeTone,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { replyToInquiryAction } from '../actions';
import type { CSInquiryListItem, CSInquiryStatus, CSInquiryType } from './types';

const PAGE_SIZE = 10;

const STATUS_FILTERS: Array<'전체' | CSInquiryStatus> = ['전체', '답변대기', '답변완료'];
const TYPE_FILTERS: Array<'전체' | CSInquiryType> = [
  '전체',
  '상품문의',
  '배송문의',
  '교환',
  '환불',
  '기타',
];

const STATUS_TONE: Record<CSInquiryStatus, StatusBadgeTone> = {
  답변대기: 'danger',
  답변완료: 'success',
};

const TYPE_TONE: Record<CSInquiryType, StatusBadgeTone> = {
  상품문의: 'neutral',
  배송문의: 'info',
  교환: 'primary',
  환불: 'danger',
  기타: 'neutral',
};

type CsPageClientProps = {
  inquiries: CSInquiryListItem[];
};

function CsPageClient({ inquiries: initialInquiries }: CsPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [inquiries, setInquiries] = useState<CSInquiryListItem[]>(initialInquiries);

  useEffect(() => {
    setInquiries(initialInquiries);
  }, [initialInquiries]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'전체' | CSInquiryStatus>('전체');
  const [typeFilter, setTypeFilter] = useState<'전체' | CSInquiryType>('전체');
  const [page, setPage] = useState(1);

  const [detailId, setDetailId] = useState<number | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const summary = useMemo(() => {
    const pending = inquiries.filter((inquiry) => inquiry.status === '답변대기').length;
    const exchangeOrRefund = inquiries.filter(
      (inquiry) => inquiry.type === '교환' || inquiry.type === '환불'
    ).length;
    return {
      total: inquiries.length,
      pending,
      done: inquiries.length - pending,
      exchangeOrRefund,
    };
  }, [inquiries]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    return inquiries.filter((inquiry) => {
      if (statusFilter !== '전체' && inquiry.status !== statusFilter) return false;
      if (typeFilter !== '전체' && inquiry.type !== typeFilter) return false;
      if (
        term &&
        !inquiry.title.toLowerCase().includes(term) &&
        !inquiry.memberName.toLowerCase().includes(term) &&
        !inquiry.memberEmail.toLowerCase().includes(term) &&
        !(inquiry.orderNo ?? '').toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [inquiries, keyword, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const detailInquiry = inquiries.find((inquiry) => inquiry.id === detailId) ?? null;

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setStatusFilter('전체');
    setTypeFilter('전체');
    setPage(1);
  }

  function openDetail(inquiry: CSInquiryListItem) {
    setDetailId(inquiry.id);
    setReplyDraft(inquiry.adminReply ?? '');
  }

  function closeDetail() {
    setDetailId(null);
    setReplyDraft('');
  }

  async function handleReplySubmit() {
    if (!detailInquiry) return;

    if (replyDraft.trim().length === 0) {
      showToast('답변 내용을 입력해 주세요.');
      return;
    }

    const prevInquiries = inquiries;
    const repliedAt = detailInquiry.repliedAt ?? detailInquiry.createdAt;
    const reply = replyDraft.trim();
    setInquiries((prev) =>
      prev.map((inquiry) =>
        inquiry.id === detailInquiry.id
          ? { ...inquiry, status: '답변완료', adminReply: reply, repliedAt }
          : inquiry
      )
    );
    closeDetail();

    const result = await replyToInquiryAction(detailInquiry.id, reply);
    if (result.error) {
      setInquiries(prevInquiries);
      showToast(result.error);
      return;
    }
    showToast('답변이 등록되었습니다.');
  }

  return (
    <>
      <AdminPageHeader
        title="CS관리"
        description="고객 문의와 교환·환불 요청을 확인하고 답변을 등록합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => {
              router.refresh();
              showToast('문의 목록을 새로고침했습니다.');
            }}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="전체 문의" value={`${summary.total}건`} />
        <AdminSummaryCard
          label="답변대기"
          value={`${summary.pending}건`}
          tone={summary.pending > 0 ? 'danger' : 'default'}
        />
        <AdminSummaryCard label="답변완료" value={`${summary.done}건`} />
        <AdminSummaryCard
          label="교환·환불 요청"
          value={`${summary.exchangeOrRefund}건`}
          tone="warning"
        />
      </div>

      <AdminFilterTabs aria-label="문의 상태 필터">
        {STATUS_FILTERS.map((status) => (
          <AdminFilterTab
            key={status}
            active={statusFilter === status}
            onClick={() => applyFilter(() => setStatusFilter(status))}
          >
            {status}
          </AdminFilterTab>
        ))}
      </AdminFilterTabs>

      <AdminToolbar
        left={
          <>
            <AdminSearchInput
              placeholder="고객명, 이메일, 주문번호, 제목 검색"
              value={keyword}
              onChange={(event) => applyFilter(() => setKeyword(event.target.value))}
            />
            <AdminSelect
              aria-label="문의 유형"
              value={typeFilter}
              onChange={(event) =>
                applyFilter(() => setTypeFilter(event.target.value as '전체' | CSInquiryType))
              }
            >
              {TYPE_FILTERS.map((type) => (
                <option key={type} value={type}>
                  {type === '전체' ? '전체 유형' : type}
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
        <AdminListMeta label="문의 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>검색 결과가 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable">유형</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-[28%]">
                    제목
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">작성자</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">주문번호</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">작성일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">상태</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((inquiry) => (
                  <AdminTableRow key={inquiry.id}>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={TYPE_TONE[inquiry.type]}>{inquiry.type}</StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="font-medium text-gray-800">{inquiry.title}</span>
                        <span className="line-clamp-1 text-sm text-gray-400">
                          {inquiry.content}
                        </span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="text-gray-700">{inquiry.memberName}</span>
                        <span className="text-sm text-gray-400">{inquiry.memberEmail}</span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell
                      density="comfortable"
                      className={inquiry.orderNo ? 'tabular-nums text-gray-600' : 'text-gray-300'}
                    >
                      {inquiry.orderNo ?? '-'}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {inquiry.createdAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={STATUS_TONE[inquiry.status]}>
                        {inquiry.status}
                      </StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <AdminTableActionButton
                        variant={inquiry.status === '답변대기' ? 'dark' : 'default'}
                        onClick={() => openDetail(inquiry)}
                      >
                        {inquiry.status === '답변대기' ? '답변하기' : '답변보기'}
                      </AdminTableActionButton>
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
        open={detailInquiry != null}
        onOpenChange={(open) => {
          if (!open) closeDetail();
        }}
      >
        <DialogContent className="w-full max-w-130">
          {detailInquiry != null && (
            <>
              <DialogHeader
                title={detailInquiry.title}
                description={`${detailInquiry.memberName} · ${detailInquiry.memberEmail}`}
              />
              <DialogBody>
                <div className="flex flex-wrap items-center gap-1.5 text-sm text-gray-400">
                  <StatusBadge tone={TYPE_TONE[detailInquiry.type]}>
                    {detailInquiry.type}
                  </StatusBadge>
                  <StatusBadge tone={STATUS_TONE[detailInquiry.status]}>
                    {detailInquiry.status}
                  </StatusBadge>
                  <span>{detailInquiry.createdAt}</span>
                  {detailInquiry.orderNo && (
                    <span className="tabular-nums">주문번호 {detailInquiry.orderNo}</span>
                  )}
                </div>

                <p className="mt-3.5 rounded-md border border-gray-200 bg-gray-50 p-3.5 text-sm leading-relaxed text-gray-700">
                  {detailInquiry.content}
                </p>

                <div className="mt-5">
                  <label
                    htmlFor="cs-admin-reply"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    관리자 답변
                  </label>
                  <Textarea
                    id="cs-admin-reply"
                    value={replyDraft}
                    onChange={(event) => setReplyDraft(event.target.value)}
                    placeholder="고객에게 전달할 답변을 입력해 주세요."
                    rows={4}
                  />
                  {detailInquiry.repliedAt && (
                    <div className="mt-1.5 text-sm text-gray-400">
                      최초 답변일: {detailInquiry.repliedAt}
                    </div>
                  )}
                </div>
              </DialogBody>
              <DialogFooter>
                <Button variant="outline" onClick={closeDetail}>
                  닫기
                </Button>
                <Button onClick={handleReplySubmit}>
                  {detailInquiry.status === '답변대기' ? '답변 등록' : '답변 수정'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export { CsPageClient };
