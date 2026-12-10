import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

function AdminFilterTabs({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="admin-filter-tabs"
      role="tablist"
      className={cn('mb-3.25 flex flex-wrap gap-1.25', className)}
      {...props}
    />
  );
}

type AdminFilterTabProps = ComponentProps<'button'> & {
  active?: boolean;
};

function AdminFilterTab({ active, className, ...props }: AdminFilterTabProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-slot="admin-filter-tab"
      className={cn(
        'rounded border border-gray-200 bg-white px-2.75 py-1.75 text-[11px] text-gray-500',
        active && 'border-primary/30 bg-primary/10 font-semibold text-primary',
        className
      )}
      {...props}
    />
  );
}

export { AdminFilterTab, AdminFilterTabs };
export type { AdminFilterTabProps };
