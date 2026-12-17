import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

// 테이블 행 안에서 짧은 값을 바로 입력하는 좁은 인풋(운송장번호 등). .inline-input
function AdminInlineInput({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="admin-inline-input"
      type={type}
      className={cn(
        'h-7.75 w-35 rounded border border-gray-200 px-2.25 text-sm outline-none focus-visible:border-primary/60',
        className
      )}
      {...props}
    />
  );
}

export { AdminInlineInput };
