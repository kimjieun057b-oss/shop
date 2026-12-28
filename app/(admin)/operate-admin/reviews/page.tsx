import type { Metadata } from 'next';

import { getReviewsForAdmin } from '@/lib/db/reviews';

import { ReviewsPageClient } from './_components/ReviewsPageClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '스토어 관리자 · 리뷰관리',
};

export default async function ReviewsPage() {
  const reviews = await getReviewsForAdmin();

  return <ReviewsPageClient reviews={reviews} />;
}
