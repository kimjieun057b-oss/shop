import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getReviewsForUser } from '@/lib/db/reviews';

export const metadata: Metadata = {
  title: '내가 쓴 리뷰',
};

export const dynamic = 'force-dynamic';

// rating(1~5)을 "★★★★☆" 형태로 보여준다.
function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

export default async function MyReviewsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const reviews = await getReviewsForUser(user.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        내가 쓴 리뷰
      </h1>

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
          <p className="text-sm text-neutral-500">작성한 리뷰가 없습니다.</p>
          <Link
            href="/mypage/orders"
            className="text-sm font-medium text-neutral-900 underline underline-offset-2 hover:text-black"
          >
            주문내역에서 리뷰 쓰기
          </Link>
        </div>
      ) : (
        <ul className="border-t border-neutral-200">
          {reviews.map((review) => (
            <li key={review.id} className="border-b border-neutral-200 py-4">
              <Link
                href={`/products/${review.productId}#reviews`}
                className="flex gap-3 hover:text-neutral-500"
              >
                <div className="relative size-16 shrink-0 bg-neutral-100">
                  <Image
                    src={review.thumbnailUrl}
                    alt={review.productName}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-400">
                      {review.createdAt} · {renderStars(review.rating)}
                    </span>
                    <span className="text-xs font-semibold tracking-wide text-neutral-900 uppercase">
                      {review.status}
                    </span>
                  </div>
                  <span className="truncate text-sm text-neutral-900">{review.productName}</span>
                  <p className="line-clamp-2 text-sm text-neutral-600">{review.content}</p>
                </div>
              </Link>
              {review.adminReply && (
                <div className="mt-3 ml-19 flex flex-col gap-1 bg-neutral-50 p-3 text-sm">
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
    </main>
  );
}
