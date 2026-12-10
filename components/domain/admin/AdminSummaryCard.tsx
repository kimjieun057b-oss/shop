import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminSummaryCardProps = {
  label: ReactNode;
  value: ReactNode;
  tone?: 'default' | 'warning' | 'danger';
  className?: string;
};

// 주문관리/배송관리 등 목록 페이지 상단의 압축형 통계 카드(.summary-mini).
// 대시보드의 MetricCard보다 작고 footnote가 없다.
function AdminSummaryCard({ label, value, tone = 'default', className }: AdminSummaryCardProps) {
  return (
    <div className={cn('rounded-md border border-gray-200 bg-white px-3.75 py-3.25', className)}>
      <span className="mb-1.75 block text-[11px] text-gray-500">{label}</span>
      <strong
        className={cn(
          'text-[18px] font-bold tracking-tight text-gray-900',
          tone === 'danger' && 'text-system-alert',
          tone === 'warning' && 'text-system-warning'
        )}
      >
        {value}
      </strong>
    </div>
  );
}

export { AdminSummaryCard };
export type { AdminSummaryCardProps };
