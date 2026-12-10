import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminEmptyStateProps = {
  children: ReactNode;
  className?: string;
};

function AdminEmptyState({ children, className }: AdminEmptyStateProps) {
  return (
    <div
      data-slot="admin-empty-state"
      className={cn('px-3.75 py-11.25 text-center text-[12px] text-gray-400', className)}
    >
      {children}
    </div>
  );
}

export { AdminEmptyState };
export type { AdminEmptyStateProps };
