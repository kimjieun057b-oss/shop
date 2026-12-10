import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminToolbarProps = {
  left?: ReactNode;
  right?: ReactNode;
  className?: string;
};

// 목록 페이지 상단의 검색/필터/액션 바(.subpage-toolbar).
function AdminToolbar({ left, right, className }: AdminToolbarProps) {
  return (
    <div
      data-slot="admin-toolbar"
      className={cn('mb-3.5 flex flex-wrap items-center justify-between gap-3', className)}
    >
      <div className="flex flex-wrap items-center gap-1.75">{left}</div>
      <div className="flex flex-wrap items-center gap-1.75">{right}</div>
    </div>
  );
}

export { AdminToolbar };
export type { AdminToolbarProps };
