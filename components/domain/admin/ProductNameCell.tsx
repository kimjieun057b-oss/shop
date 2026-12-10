import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type ProductNameCellProps = {
  thumbnail?: ReactNode;
  name: ReactNode;
  className?: string;
};

function ProductNameCell({ thumbnail, name, className }: ProductNameCellProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {thumbnail != null && (
        <span className="flex size-8.5 shrink-0 items-center justify-center rounded bg-gray-100 text-[17px]">
          {thumbnail}
        </span>
      )}
      <span className="font-medium text-gray-700">{name}</span>
    </div>
  );
}

export { ProductNameCell };
export type { ProductNameCellProps };
