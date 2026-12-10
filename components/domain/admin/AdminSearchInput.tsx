import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

function AdminSearchInput({ className, type = 'text', ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="admin-search-input"
      type={type}
      className={cn(
        'h-8.75 w-57.5 rounded border border-gray-300 bg-white px-2.75 text-[12px] text-gray-700 outline-none placeholder:text-gray-400 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/20',
        className
      )}
      {...props}
    />
  );
}

export { AdminSearchInput };
