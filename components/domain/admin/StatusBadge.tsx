import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

// docs/DESIGN_SYSTEM.md 2.3절 상태 배지 매핑 기준.
// components/common/Badge는 테두리형(outline) 배지라 주문/상품 상태처럼
// 배경을 채운 필(pill) 스타일과 맞지 않아, 관리자 전용으로 별도 구현한다.
const statusBadgeVariants = cva(
  'inline-block rounded-sm px-2 py-1.25 text-[11px] font-semibold whitespace-nowrap',
  {
    variants: {
      tone: {
        success: 'bg-system-success/10 text-system-success',
        primary: 'bg-primary/10 text-primary',
        info: 'bg-system-information/10 text-system-information',
        danger: 'bg-system-alert/10 text-system-alert',
        neutral: 'bg-gray-100 text-gray-600',
      },
    },
    defaultVariants: {
      tone: 'neutral',
    },
  }
);

type StatusBadgeTone = VariantProps<typeof statusBadgeVariants>['tone'];

type StatusBadgeProps = {
  tone?: StatusBadgeTone;
  className?: string;
  children: ReactNode;
};

function StatusBadge({ tone, className, children }: StatusBadgeProps) {
  return (
    <span className={cn(statusBadgeVariants({ tone }), className)}>
      {children}
    </span>
  );
}

export { StatusBadge, statusBadgeVariants };
export type { StatusBadgeProps, StatusBadgeTone };
