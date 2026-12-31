'use client';

import Image from 'next/image';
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
  ProductNameCell,
  StatusBadge,
  type StatusBadgeTone,
} from '@/components/domain/admin';

import { useAdminToastContext } from '../../_components/admin-toast-context';
import { replyToReviewAction, setReviewStatusAction } from '../actions';
import type { AdminReviewListItem, ReviewStatus } from './types';

const PAGE_SIZE = 10;

const STATUS_FILTERS: Array<'전체' | ReviewStatus> = ['전체', '노출', '숨김'];
const RATING_FILTERS: Array<'전체' | number> = ['전체', 5, 4, 3, 2, 1];

const STATUS_TONE: Record<ReviewStatus, StatusBadgeTone> = {
  노출: 'success',
  숨김: 'neutral',
};

// rating(1~5)을 "★★★★☆" 형태로 보여준다.
function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

type ReviewsPageClientProps = {
  reviews: AdminReviewListItem[];
};

function ReviewsPageClient({ reviews: initialReviews }: ReviewsPageClientProps) {
  const router = useRouter();
  const { showToast } = useAdminToastContext();

  const [reviews, setReviews] = useState<AdminReviewListItem[]>(initialReviews);

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'전체' | ReviewStatus>('전체');
  const [ratingFilter, setRatingFilter] = useState<'전체' | number>('전체');
  const [page, setPage] = useState(1);

  const [detailId, setDetailId] = useState<number | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const summary = useMemo(() => {
    const visible = reviews.filter((review) => review.status === '노출');
    const photoCount = reviews.filter((review) => review.images.length > 0).length;
    const averageRating =
      visible.length === 0
        ? 0
        : Math.round((visible.reduce((sum, review) => sum + review.rating, 0) / visible.length) * 10) / 10;

    return {
      total: reviews.length,
      visible: visible.length,
      hidden: reviews.length - visible.length,
      photoCount,
      averageRating,
    };
  }, [reviews]);

  const filtered = useMemo(() => {
    const term = keyword.trim().toLowerCase();

    return reviews.filter((review) => {
      if (statusFilter !== '전체' && review.status !== statusFilter) return false;
      if (ratingFilter !== '전체' && review.rating !== ratingFilter) return false;
      if (
        term &&
        !review.productName.toLowerCase().includes(term) &&
        !review.memberName.toLowerCase().includes(term) &&
        !review.memberEmail.toLowerCase().includes(term) &&
        !review.content.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [reviews, keyword, statusFilter, ratingFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const detailReview = reviews.find((review) => review.id === detailId) ?? null;

  function applyFilter(update: () => void) {
    update();
    setPage(1);
  }

  function handleReset() {
    setKeyword('');
    setStatusFilter('전체');
    setRatingFilter('전체');
    setPage(1);
  }

  function openDetail(review: AdminReviewListItem) {
    setDetailId(review.id);
    setReplyDraft(review.adminReply ?? '');
  }

  function closeDetail() {
    setDetailId(null);
    setReplyDraft('');
  }

  async function handleReplySubmit() {
    if (!detailReview) return;

    if (replyDraft.trim().length === 0) {
      showToast('답변 내용을 입력해 주세요.');
      return;
    }

    const prevReviews = reviews;
    const repliedAt = detailReview.repliedAt ?? detailReview.createdAt;
    const reply = replyDraft.trim();
    setReviews((prev) =>
      prev.map((review) =>
        review.id === detailReview.id ? { ...review, adminReply: reply, repliedAt } : review
      )
    );
    closeDetail();

    const result = await replyToReviewAction(detailReview.id, reply);
    if (result.error) {
      setReviews(prevReviews);
      showToast(result.error);
      return;
    }
    showToast('답변이 등록되었습니다.');
  }

  async function handleToggleStatus(review: AdminReviewListItem) {
    const nextStatus: ReviewStatus = review.status === '노출' ? '숨김' : '노출';
    setReviews((prev) =>
      prev.map((item) => (item.id === review.id ? { ...item, status: nextStatus } : item))
    );
    showToast(nextStatus === '숨김' ? '리뷰가 숨김 처리되었습니다.' : '리뷰가 다시 노출됩니다.');

    const result = await setReviewStatusAction(review.id, nextStatus);
    if (result.error) {
      setReviews((prev) =>
        prev.map((item) => (item.id === review.id ? { ...item, status: review.status } : item))
      );
      showToast(result.error);
    }
  }

  return (
    <>
      <AdminPageHeader
        title="리뷰관리"
        description="구매 인증 리뷰를 확인하고 신고·부적절한 리뷰를 숨기거나 답글을 등록합니다."
        actions={
          <Button
            variant="outline"
            size="small"
            onClick={() => {
              router.refresh();
              showToast('리뷰 목록을 새로고침했습니다.');
            }}
          >
            ↻ 새로고침
          </Button>
        }
      />

      <div className="mb-4.25 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <AdminSummaryCard label="전체 리뷰" value={`${summary.total}건`} />
        <AdminSummaryCard label="노출중" value={`${summary.visible}건`} />
        <AdminSummaryCard
          label="숨김"
          value={`${summary.hidden}건`}
          tone={summary.hidden > 0 ? 'warning' : 'default'}
        />
        <AdminSummaryCard label="평균 평점(노출)" value={`${summary.averageRating.toFixed(1)}점`} />
      </div>

      <AdminFilterTabs aria-label="노출 상태 필터">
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
              placeholder="상품명, 작성자명, 이메일, 내용 검색"
              value={keyword}
              onChange={(event) => applyFilter(() => setKeyword(event.target.value))}
            />
            <AdminSelect
              aria-label="평점"
              value={ratingFilter}
              onChange={(event) =>
                applyFilter(() =>
                  setRatingFilter(event.target.value === '전체' ? '전체' : Number(event.target.value))
                )
              }
            >
              {RATING_FILTERS.map((rating) => (
                <option key={rating} value={rating}>
                  {rating === '전체' ? '전체 평점' : `★${rating}`}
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
        <AdminListMeta label="리뷰 목록" count={`총 ${filtered.length}건`} />
        <AdminPanelBody>
          {paged.length === 0 ? (
            <AdminEmptyState>검색 결과가 없습니다.</AdminEmptyState>
          ) : (
            <AdminTable>
              <AdminTableHead>
                <AdminTableRow>
                  <AdminTableHeadCell density="comfortable" className="w-[26%]">
                    상품
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">평점</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">작성자</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable" className="w-[26%]">
                    내용
                  </AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">작성일</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">상태</AdminTableHeadCell>
                  <AdminTableHeadCell density="comfortable">관리</AdminTableHeadCell>
                </AdminTableRow>
              </AdminTableHead>
              <AdminTableBody>
                {paged.map((review) => (
                  <AdminTableRow key={review.id}>
                    <AdminTableCell density="comfortable">
                      <ProductNameCell
                        thumbnail={
                          <Image
                            src={review.productThumbnailUrl}
                            alt={review.productName}
                            width={34}
                            height={34}
                            className="size-8.5 rounded object-cover"
                          />
                        }
                        name={review.productName}
                      />
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="whitespace-nowrap text-primary">
                      {renderStars(review.rating)}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="text-gray-700">{review.memberName}</span>
                        <span className="text-sm text-gray-400">{review.memberEmail}</span>
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <span className="flex flex-col">
                        <span className="line-clamp-1 text-gray-700">{review.content}</span>
                        {review.images.length > 0 && (
                          <span className="mt-0.75 text-sm text-gray-400">
                            📷 사진 {review.images.length}장
                          </span>
                        )}
                      </span>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable" className="text-gray-500">
                      {review.createdAt}
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <StatusBadge tone={STATUS_TONE[review.status]}>{review.status}</StatusBadge>
                    </AdminTableCell>
                    <AdminTableCell density="comfortable">
                      <div className="flex items-center gap-1.5">
                        <AdminTableActionButton
                          variant={review.adminReply ? 'default' : 'dark'}
                          onClick={() => openDetail(review)}
                        >
                          {review.adminReply ? '답변보기' : '답변하기'}
                        </AdminTableActionButton>
                        <AdminTableActionButton onClick={() => handleToggleStatus(review)}>
                          {review.status === '노출' ? '숨기기' : '노출'}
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
        open={detailReview != null}
        onOpenChange={(open) => {
          if (!open) closeDetail();
        }}
      >
        <DialogContent className="w-full max-w-130">
          {detailReview != null && (
            <>
              <DialogHeader
                title={detailReview.productName}
                description={`${detailReview.memberName} · ${detailReview.memberEmail}`}
              />
              <DialogBody>
                <div className="flex flex-wrap items-center gap-1.5 text-sm text-gray-400">
                  <span className="text-primary">{renderStars(detailReview.rating)}</span>
                  <StatusBadge tone={STATUS_TONE[detailReview.status]}>
                    {detailReview.status}
                  </StatusBadge>
                  <span>{detailReview.createdAt}</span>
                </div>

                <p className="mt-3.5 rounded-md border border-gray-200 bg-gray-50 p-3.5 text-sm leading-relaxed whitespace-pre-wrap text-gray-700">
                  {detailReview.content}
                </p>

                {detailReview.images.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {detailReview.images.map((image, index) => (
                      <Image
                        key={image}
                        src={image}
                        alt={`${detailReview.productName} 리뷰 사진 ${index + 1}`}
                        width={72}
                        height={72}
                        className="size-18 rounded-md border border-gray-200 object-cover"
                      />
                    ))}
                  </div>
                )}

                <div className="mt-5">
                  <label
                    htmlFor="review-admin-reply"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    관리자 답글
                  </label>
                  <Textarea
                    id="review-admin-reply"
                    value={replyDraft}
                    onChange={(event) => setReplyDraft(event.target.value)}
                    placeholder="고객에게 전달할 답글을 입력해 주세요."
                    rows={4}
                  />
                  {detailReview.repliedAt && (
                    <div className="mt-1.5 text-sm text-gray-400">
                      최초 답글일: {detailReview.repliedAt}
                    </div>
                  )}
                </div>
              </DialogBody>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    handleToggleStatus(detailReview);
                    closeDetail();
                  }}
                >
                  {detailReview.status === '노출' ? '숨기기' : '다시 노출'}
                </Button>
                <Button onClick={handleReplySubmit}>
                  {detailReview.adminReply ? '답변 수정' : '답변 등록'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export { ReviewsPageClient };
