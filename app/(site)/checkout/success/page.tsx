import type { Metadata } from 'next';
import Link from 'next/link';

import { confirmPaymentAction } from '../../_actions/checkout';

export const metadata: Metadata = {
  title: '결제 처리 중',
};

export const dynamic = 'force-dynamic';

type CheckoutSuccessPageProps = {
  searchParams: Promise<{ paymentKey?: string; orderId?: string; amount?: string }>;
};

export default async function CheckoutSuccessPage({ searchParams }: CheckoutSuccessPageProps) {
  const { paymentKey, orderId, amount } = await searchParams;

  if (!paymentKey || !orderId || !amount) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-lg font-bold text-gray-900">잘못된 접근입니다</h1>
        <p className="mt-2 text-sm text-gray-500">결제 정보를 확인할 수 없습니다.</p>
        <Link href="/cart" className="mt-6 inline-block text-sm text-primary underline">
          장바구니로 돌아가기
        </Link>
      </main>
    );
  }

  // 성공 시 confirmPaymentAction 내부에서 주문완료 화면으로 redirect() 한다.
  // 그 redirect는 Next.js가 특수한 에러를 던지는 방식으로 동작하므로, 여기 아래 JSX까지
  // 도달한다는 건 승인에 실패해 에러가 반환됐다는 뜻이다.
  const result = await confirmPaymentAction({ paymentKey, orderId, amount: Number(amount) });

  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-lg font-bold text-gray-900">결제 승인에 실패했습니다</h1>
      <p className="mt-2 text-sm text-gray-500">{result.error}</p>
      <Link href="/cart" className="mt-6 inline-block text-sm text-primary underline">
        장바구니로 돌아가기
      </Link>
    </main>
  );
}
