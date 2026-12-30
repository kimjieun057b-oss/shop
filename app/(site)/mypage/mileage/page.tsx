import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getSessionUser } from '@/lib/auth/session';
import { getMileageBalance, getMileageHistoryForUser } from '@/lib/db/mileage';

export const metadata: Metadata = {
  title: '적립금내역',
};

export const dynamic = 'force-dynamic';

function formatAmount(value: number) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('ko-KR')}원`;
}

export default async function MileagePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login');
  }

  const [balance, history] = await Promise.all([
    getMileageBalance(user.id),
    getMileageHistoryForUser(user.id),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        적립금내역
      </h1>

      <section className="mb-8 bg-neutral-900 px-6 py-8 text-center text-white">
        <p className="mb-2.5 text-xs text-white/70">현재 보유 적립금</p>
        <p className="text-3xl font-bold">{balance.toLocaleString('ko-KR')}원</p>
      </section>

      <table className="w-full border-t border-black text-sm">
        <thead>
          <tr>
            <th className="border-b border-neutral-200 px-2 py-3 text-left text-xs font-semibold text-neutral-500">
              일자
            </th>
            <th className="border-b border-neutral-200 px-2 py-3 text-left text-xs font-semibold text-neutral-500">
              내용
            </th>
            <th className="border-b border-neutral-200 px-2 py-3 text-right text-xs font-semibold text-neutral-500">
              적립/사용
            </th>
            <th className="border-b border-neutral-200 px-2 py-3 text-right text-xs font-semibold text-neutral-500">
              잔액
            </th>
          </tr>
        </thead>
        <tbody>
          {history.length === 0 ? (
            <tr>
              <td colSpan={4} className="border-b border-neutral-200 px-2 py-16 text-center text-neutral-500">
                적립금 내역이 없습니다.
              </td>
            </tr>
          ) : (
            history.map((row) => (
              <tr key={row.id}>
                <td className="border-b border-neutral-200 px-2 py-4 text-xs whitespace-nowrap text-neutral-400">
                  {row.date}
                </td>
                <td className="border-b border-neutral-200 px-2 py-4 text-neutral-900">{row.label}</td>
                <td className="border-b border-neutral-200 px-2 py-4 text-right font-semibold whitespace-nowrap text-neutral-900">
                  {formatAmount(row.amount)}
                </td>
                <td className="border-b border-neutral-200 px-2 py-4 text-right whitespace-nowrap text-neutral-500">
                  {row.balanceAfter.toLocaleString('ko-KR')}원
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
