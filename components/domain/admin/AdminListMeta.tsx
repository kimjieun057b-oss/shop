import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminListMetaProps = {
  label: ReactNode;
  count: ReactNode;
  className?: string;
};

// 목록 패널 상단의 "주문 목록 / 총 N건" 같은 메타 바. .list-meta
function AdminListMeta({ label, count, className }: AdminListMetaProps) {
  return (
    <div
      data-slot="admin-list-meta"
      className={cn(
        'flex items-center justify-between border-b border-gray-200 px-4 py-3.25 text-[11px] text-gray-400',
        className
      )}
    >
      <span>{label}</span>
      <strong className="text-gray-700">{count}</strong>
    </div>
  );
}

export { AdminListMeta };
export type { AdminListMetaProps };
