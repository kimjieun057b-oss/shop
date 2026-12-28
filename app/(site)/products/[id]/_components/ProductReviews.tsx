'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { FileUpload, FileUploadItem } from '@/components/common/FileUpload';
import { Textarea } from '@/components/common/Textarea';
import { cn } from '@/lib/utils';

import { createReviewAction } from '../../../_actions/reviews';

type ProductReviewItem = {
  id: number;
  rating: number;
  content: string;
  images: string[];
  authorName: string;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

type ReviewableOrderItemOption = {
  orderItemId: number;
  optionLabel: string;
  orderedAt: string;
};

type ProductReviewsProps = {
  productId: number;
  reviews: ProductReviewItem[];
  reviewableOrderItems: ReviewableOrderItemOption[];
  isLoggedIn: boolean;
};

// rating(1~5)을 "★★★★☆" 형태로 보여준다.
function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

function ProductReviews({
  productId,
  reviews,
  reviewableOrderItems: initialReviewableOrderItems,
  isLoggedIn,
}: ProductReviewsProps) {
  const router = useRouter();

  const [reviewableOrderItems, setReviewableOrderItems] = useState(initialReviewableOrderItems);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [orderItemId, setOrderItemId] = useState<number | null>(
    initialReviewableOrderItems[0]?.orderItemId ?? null
  );
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function resetForm() {
    setRating(0);
    setContent('');
    setImages([]);
    setIsFormOpen(false);
  }

  async function handleSubmit() {
    if (!orderItemId) return;
    if (rating < 1) {
      setFeedback('평점을 선택해 주세요.');
      return;
    }
    if (content.trim().length === 0) {
      setFeedback('리뷰 내용을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    const result = await createReviewAction(productId, orderItemId, rating, content, images);

    setIsSubmitting(false);

    if (result.error) {
      setFeedback(result.error);
      return;
    }

    setReviewableOrderItems((prev) => prev.filter((item) => item.orderItemId !== orderItemId));
    resetForm();
    setFeedback('리뷰가 등록되었습니다.');
    router.refresh();
  }

  return (
    <section id="reviews" className="mt-16 scroll-mt-24 border-t border-neutral-200 pt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">리뷰 {reviews.length}개</h2>

        {isLoggedIn && reviewableOrderItems.length > 0 && !isFormOpen && (
          <Button variant="shopOutline" size="small" onClick={() => setIsFormOpen(true)}>
            리뷰 작성하기
          </Button>
        )}
      </div>

      {!isLoggedIn && (
        <p className="mt-3 text-sm text-neutral-500">
          <Link href="/login" className="underline underline-offset-2">
            로그인
          </Link>
          {' '}후 구매하신 상품에 리뷰를 남길 수 있어요.
        </p>
      )}

      {isLoggedIn && reviewableOrderItems.length === 0 && (
        <p className="mt-3 text-sm text-neutral-500">
          이 상품을 구매하고 배송완료 후에 리뷰를 작성할 수 있어요.
        </p>
      )}

      {isFormOpen && (
        <div className="mt-4 flex flex-col gap-4 border border-neutral-200 p-5">
          {reviewableOrderItems.length > 1 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs tracking-wide text-neutral-500 uppercase">구매 내역 선택</span>
              <select
                value={orderItemId ?? ''}
                onChange={(event) => setOrderItemId(Number(event.target.value))}
                className="border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              >
                {reviewableOrderItems.map((item) => (
                  <option key={item.orderItemId} value={item.orderItemId}>
                    {item.orderedAt} 구매 · {item.optionLabel}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="text-xs tracking-wide text-neutral-500 uppercase">평점</span>
            <div className="flex gap-1 text-2xl text-neutral-300">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`평점 ${value}점`}
                  onClick={() => setRating(value)}
                  className={cn('leading-none', value <= rating && 'text-neutral-900')}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs tracking-wide text-neutral-500 uppercase">리뷰 내용</span>
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="상품을 사용해 보신 솔직한 후기를 남겨 주세요."
              rows={4}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs tracking-wide text-neutral-500 uppercase">
              사진 첨부 (선택)
            </span>
            {images.map((file, index) => (
              <FileUploadItem
                key={`${file.name}-${index}`}
                label={file.name}
                onRemove={() => setImages((prev) => prev.filter((_, i) => i !== index))}
              />
            ))}
            <FileUpload
              title="사진을 올리거나 클릭해서 선택하세요"
              description="JPG, PNG / 최대 10MB"
              accept="image/*"
              multiple
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                if (files.length > 0) setImages((prev) => [...prev, ...files]);
                event.target.value = '';
              }}
            />
          </div>

          {feedback && <p className="text-sm text-neutral-700">{feedback}</p>}

          <div className="flex gap-2">
            <Button
              variant="shopOutline"
              size="large"
              className="flex-1"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              취소
            </Button>
            <Button
              variant="shopPrimary"
              size="large"
              className="flex-1"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              등록
            </Button>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">아직 등록된 리뷰가 없습니다.</p>
      ) : (
        <ul className="mt-6 flex flex-col divide-y divide-neutral-200">
          {reviews.map((review) => (
            <li key={review.id} className="flex flex-col gap-2 py-5">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-neutral-900">{renderStars(review.rating)}</span>
                <span className="text-neutral-500">{review.authorName}</span>
                <span className="text-neutral-400">{review.createdAt}</span>
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
                {review.content}
              </p>
              {review.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {review.images.map((image, index) => (
                    <div key={image} className="relative size-20 bg-neutral-100">
                      <Image
                        src={image}
                        alt={`리뷰 사진 ${index + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
              {review.adminReply && (
                <div className="mt-1 flex flex-col gap-1 bg-neutral-50 p-3 text-sm">
                  <span className="font-medium text-neutral-700">판매자 답변</span>
                  <p className="leading-relaxed whitespace-pre-wrap text-neutral-600">
                    {review.adminReply}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export { ProductReviews };
