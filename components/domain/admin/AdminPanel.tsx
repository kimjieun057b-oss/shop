import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

function AdminPanel({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      data-slot="admin-panel"
      className={cn('rounded-md border border-gray-200 bg-white', className)}
      {...props}
    />
  );
}

type AdminPanelHeaderProps = {
  title: ReactNode;
  rightSlot?: ReactNode;
  className?: string;
};

function AdminPanelHeader({ title, rightSlot, className }: AdminPanelHeaderProps) {
  return (
    <div
      data-slot="admin-panel-header"
      className={cn(
        'flex h-13.75 items-center justify-between border-b border-gray-200 px-4.5',
        className
      )}
    >
      <h2 className="text-sm font-bold tracking-tight">{title}</h2>
      {rightSlot}
    </div>
  );
}

function AdminPanelMoreLink({ className, ...props }: ComponentProps<'a'>) {
  return (
    <a
      data-slot="admin-panel-more-link"
      className={cn('text-xs text-primary no-underline', className)}
      {...props}
    />
  );
}

function AdminPanelBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="admin-panel-body" className={cn(className)} {...props} />
  );
}

export { AdminPanel, AdminPanelBody, AdminPanelHeader, AdminPanelMoreLink };
export type { AdminPanelHeaderProps };
