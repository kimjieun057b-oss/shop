import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { getReviewsForBoard, type ReviewBoardSort } from '@/lib/db/reviews';

export const metadata: Metadata = {
  title: '상품 사용후기',
};

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

type RawParams = {
  q?: string;
  sort?: string;
  page?: string;
};

type ReviewsPageProps = {
  searchParams: Promise<RawParams>;
};

function buildHref(params: RawParams, overrides: RawParams) {
  const merged = { ...params, ...overrides };
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (value) qs.set(key, value);
  }
  const query = qs.toString();
  return query ? `/reviews?${query}` : '/reviews';
}

const SORT_OPTIONS: { value: ReviewBoardSort; label: string }[] = [
  { value: 'latest', label: '최신순' },
  { value: 'rating_desc', label: '평점 높은순' },
  { value: 'rating_asc', label: '평점 낮은순' },
];

// rating(1~5)을 "★★★★☆" 형태로 보여준다.
function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

export default async function ReviewsPage({ searchParams }: ReviewsPageProps) {
  const params = await searchParams;
  const sort: ReviewBoardSort =
    params.sort === 'rating_desc' || params.sort === 'rating_asc' ? params.sort : 'latest';
  const page = params.page ? Math.max(1, Number(params.page) || 1) : 1;

  const { items, total } = await getReviewsForBoard({ q: params.q, sort, page, pageSize: PAGE_SIZE });
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        상품 사용후기
      </h1>
      <p className="mt-2 text-sm text-neutral-500">고객님들이 직접 남겨주신 솔직한 후기입니다.</p>

      <form className="mt-8 flex items-center justify-between gap-4 border-b border-black pb-5">
        <p className="text-sm font-semibold text-neutral-900">
          전체 리뷰 <span className="font-normal text-neutral-500">{total}개</span>
        </p>
        <div className="flex items-center gap-3">
          <input
            type="text"
            name="q"
            defaultValue={params.q ?? ''}
            placeholder="상품명·내용 키워드 검색"
            className="h-10 w-48 border border-neutral-200 px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-black focus:outline-none sm:w-60"
          />
          {sort !== 'latest' && <input type="hidden" name="sort" value={sort} />}
          <button
            type="submit"
            className="h-10 border border-black px-4 text-xs font-semibold tracking-wide text-neutral-900 uppercase hover:bg-neutral-50"
          >
            검색
          </button>
        </div>
      </form>

      <div className="mt-3 flex justify-end gap-4 text-xs">
        {SORT_OPTIONS.map((option) => (
          <Link
            key={option.value}
            href={buildHref(params, { sort: option.value === 'latest' ? undefined : option.value, page: undefined })}
            className={`uppercase tracking-wide ${
              sort === option.value ? 'font-semibold text-black' : 'text-neutral-400 hover:text-black'
            }`}
          >
            {option.label}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="py-24 text-center text-sm text-neutral-500">등록된 리뷰가 없습니다.</p>
      ) : (
        <ul className="mt-4 flex flex-col">
          {items.map((review) => (
            <li key={review.id} className="border-b border-neutral-100 py-7 first:pt-0">
              <Link href={`/reviews/${review.id}`} className="flex items-start gap-6 hover:text-neutral-500">
                <div className="min-w-0 flex-1">
                  <p className="mb-2 text-xs text-neutral-500">{review.productName}</p>
                  <p className="mb-2 text-sm text-neutral-900">{renderStars(review.rating)}</p>
                  <p className="line-clamp-2 text-sm leading-relaxed text-neutral-700">{review.excerpt}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-neutral-400">
                    <span>{review.authorName}</span>
                    <span aria-hidden className="size-0.5 rounded-full bg-neutral-300" />
                    <span>{review.createdAt}</span>
                  </div>
                </div>
                <div className="relative size-25 shrink-0 bg-neutral-100 sm:size-30">
                  <Image
                    src={review.photoUrl ?? review.productThumbnailUrl}
                    alt=""
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <div className="mt-12 flex items-center justify-center gap-4 text-sm">
          <Link
            href={buildHref(params, { page: String(Math.max(1, page - 1)) })}
            aria-disabled={page <= 1}
            className={`uppercase tracking-wide ${
              page <= 1 ? 'pointer-events-none text-neutral-300' : 'text-neutral-700 hover:text-black'
            }`}
          >
            이전
          </Link>
          <span className="text-neutral-500">
            {page} / {pageCount}
          </span>
          <Link
            href={buildHref(params, { page: String(Math.min(pageCount, page + 1)) })}
            aria-disabled={page >= pageCount}
            className={`uppercase tracking-wide ${
              page >= pageCount ? 'pointer-events-none text-neutral-300' : 'text-neutral-700 hover:text-black'
            }`}
          >
            다음
          </Link>
        </div>
      )}
    </div>
  );
}
