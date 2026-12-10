import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

const adminTableActionButtonVariants = cva(
  'rounded px-2.25 py-1.5 text-[11px] disabled:cursor-not-allowed disabled:opacity-45',
  {
    variants: {
      variant: {
        default: 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50',
        dark: 'border border-gray-800 bg-gray-800 text-white hover:bg-gray-900',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

type AdminTableActionButtonProps = ComponentProps<'button'> &
  VariantProps<typeof adminTableActionButtonVariants>;

// 목록 테이블 행 안의 작은 액션 버튼(상세보기/발송 처리 등). .table-action / .table-action.dark
function AdminTableActionButton({
  className,
  variant,
  type = 'button',
  ...props
}: AdminTableActionButtonProps) {
  return (
    <button
      type={type}
      data-slot="admin-table-action-button"
      className={cn(adminTableActionButtonVariants({ variant }), className)}
      {...props}
    />
  );
}

export { AdminTableActionButton, adminTableActionButtonVariants };
export type { AdminTableActionButtonProps };
