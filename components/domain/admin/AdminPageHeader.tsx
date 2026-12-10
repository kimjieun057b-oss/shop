import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type AdminPageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

function AdminPageHeader({
  title,
  description,
  actions,
  className,
}: AdminPageHeaderProps) {
  return (
    <div
      data-slot="admin-page-header"
      className={cn(
        'mb-6.25 flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between',
        className
      )}
    >
      <div>
        <h1 className="mb-1.75 text-[19px] font-bold tracking-tight text-gray-900 sm:text-[23px]">
          {title}
        </h1>
        {description != null && (
          <div className="text-[12px] text-gray-500">{description}</div>
        )}
      </div>
      {actions != null && (
        <div className="flex gap-2">{actions}</div>
      )}
    </div>
  );
}

export { AdminPageHeader };
export type { AdminPageHeaderProps };
