import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// 테이블 행 안에서 짧은 값을 바로 입력하는 좁은 인풋(운송장번호 등). .inline-input
function AdminInlineInput({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="admin-inline-input"
      type={type}
      className={cn(
        'h-7.25 w-28.75 rounded border border-gray-200 px-1.75 text-[11px] outline-none focus-visible:border-primary/60',
        className
      )}
      {...props}
    />
  );
}

export { AdminInlineInput };
