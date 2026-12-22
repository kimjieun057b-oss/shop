import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '결제 실패',
};

type CheckoutFailPageProps = {
  searchParams: Promise<{ code?: string; message?: string }>;
};

export default async function CheckoutFailPage({ searchParams }: CheckoutFailPageProps) {
  const { code, message } = await searchParams;

  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-lg font-bold text-gray-900">결제가 완료되지 않았습니다</h1>
      <p className="mt-2 text-sm text-gray-500">{message ?? '결제가 취소되었거나 실패했습니다.'}</p>
      {code && <p className="mt-1 text-xs text-gray-300">({code})</p>}
      <Link href="/cart" className="mt-6 inline-block text-sm text-primary underline">
        장바구니로 돌아가기
      </Link>
    </main>
  );
}
