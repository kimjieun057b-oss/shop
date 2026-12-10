import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// 네이티브 <select> 기반의 단순 필터 드롭다운(.select-control).
// 폼에서 값 선택이 핵심인 경우에는 components/common/Dropdown을 사용한다.
function AdminSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      data-slot="admin-select"
      className={cn(
        'h-8.75 rounded border border-gray-300 bg-white px-2.5 text-[12px] text-gray-700 outline-none focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20',
        className
      )}
      {...props}
    />
  );
}

export { AdminSelect };
