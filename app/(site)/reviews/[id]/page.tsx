import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getReviewForBoard } from '@/lib/db/reviews';

export const dynamic = 'force-dynamic';

type ReviewDetailPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ReviewDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const review = await getReviewForBoard(Number(id));
  return { title: review ? `${review.productName} 후기` : '리뷰 상세' };
}

function formatPrice(value: number) {
  return `${value.toLocaleString('ko-KR')}원`;
}

// rating(1~5)을 "★★★★☆" 형태로 보여준다.
function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

export default async function ReviewDetailPage({ params }: ReviewDetailPageProps) {
  const { id } = await params;
  const review = await getReviewForBoard(Number(id));

  if (!review) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-180 px-4 py-10 sm:px-6 sm:py-12">
      <div className="mb-8 flex items-center gap-5 bg-neutral-50 p-5">
        <div className="relative size-18 shrink-0 bg-white">
          <Image
            src={review.productThumbnailUrl}
            alt=""
            fill
            sizes="72px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-neutral-900">{review.productName}</h2>
          <p className="mt-1 text-sm text-neutral-500">{formatPrice(review.productPrice)}</p>
        </div>
        <Link
          href={`/products/${review.productId}`}
          className="shrink-0 bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-black"
        >
          상품 상세보기
        </Link>
      </div>

      <div className="mb-8 border-b border-black pb-6">
        <p className="mb-3 text-neutral-900">{renderStars(review.rating)}</p>
        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <span>{review.authorName}</span>
          <span aria-hidden className="size-0.5 rounded-full bg-neutral-300" />
          <span>{review.createdAt}</span>
        </div>
      </div>

      <div className="mb-8 text-sm leading-relaxed whitespace-pre-wrap text-neutral-900">
        {review.content}
      </div>

      {review.images.length > 0 && (
        <div className="mb-8 grid grid-cols-3 gap-2.5">
          {review.images.map((image, index) => (
            <div key={image} className="relative aspect-square bg-neutral-100">
              <Image src={image} alt={`리뷰 사진 ${index + 1}`} fill sizes="200px" className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <div className="mb-10 flex items-center justify-between border-b border-neutral-200 pb-6">
        <Link href="/reviews" className="text-sm text-neutral-500 underline underline-offset-2 hover:text-black">
          목록으로
        </Link>
      </div>

      {review.adminReply && (
        <div className="mb-10 flex flex-col gap-1 bg-neutral-50 p-4 text-sm">
          <span className="font-medium text-neutral-700">판매자 답변{review.repliedAt && ` · ${review.repliedAt}`}</span>
          <p className="leading-relaxed whitespace-pre-wrap text-neutral-600">{review.adminReply}</p>
        </div>
      )}

      <nav className="border-t border-black text-sm">
        {review.prevId ? (
          <Link
            href={`/reviews/${review.prevId}`}
            className="flex items-center gap-4 border-b border-neutral-100 py-4 hover:text-neutral-500"
          >
            <span className="shrink-0 font-semibold text-neutral-500">이전글</span>
            <span className="min-w-0 flex-1 truncate">{review.prevExcerpt}</span>
          </Link>
        ) : (
          <div className="flex items-center gap-4 border-b border-neutral-100 py-4 text-neutral-300">
            <span className="shrink-0 font-semibold">이전글</span>
            <span>이전 글이 없습니다.</span>
          </div>
        )}
        {review.nextId ? (
          <Link
            href={`/reviews/${review.nextId}`}
            className="flex items-center gap-4 border-b border-neutral-100 py-4 hover:text-neutral-500"
          >
            <span className="shrink-0 font-semibold text-neutral-500">다음글</span>
            <span className="min-w-0 flex-1 truncate">{review.nextExcerpt}</span>
          </Link>
        ) : (
          <div className="flex items-center gap-4 border-b border-neutral-100 py-4 text-neutral-300">
            <span className="shrink-0 font-semibold">다음글</span>
            <span>다음 글이 없습니다.</span>
          </div>
        )}
      </nav>

      <Link
        href="/reviews"
        className="mt-8 flex h-13 items-center justify-center border border-black text-sm font-semibold text-neutral-900 hover:bg-neutral-50"
      >
        전체 리뷰 목록 보기
      </Link>
    </div>
  );
}
