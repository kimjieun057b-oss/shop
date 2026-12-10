import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminBreadcrumbItem = {
  label: ReactNode;
};

type AdminTopbarProps = {
  breadcrumbs: AdminBreadcrumbItem[];
  rightSlot?: ReactNode;
  className?: string;
};

function AdminTopbar({ breadcrumbs, rightSlot, className }: AdminTopbarProps) {
  return (
    <header
      data-slot="admin-topbar"
      className={cn(
        'flex h-16.5 items-center justify-between border-b border-gray-200 bg-white px-3.25 sm:px-5.5 lg:px-8.5',
        className
      )}
    >
      <nav aria-label="현재 위치" className="flex items-center text-[12px] text-gray-400">
        {breadcrumbs.map((item, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <span key={index} className="flex items-center">
              {index > 0 && <span className="mx-1.75 text-gray-300">/</span>}
              <span className={isLast ? 'font-semibold text-gray-700' : undefined}>
                {item.label}
              </span>
            </span>
          );
        })}
      </nav>
      {rightSlot != null && (
        <div className="flex items-center gap-5 text-[12px] text-gray-600">
          {rightSlot}
        </div>
      )}
    </header>
  );
}

export { AdminTopbar };
export type { AdminBreadcrumbItem, AdminTopbarProps };
