'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { AdminNavItem, AdminNavSection } from './types';

type AdminSidebarProps = {
  activeId: string;
  onNavigate?: (id: string) => void;
  brand: ReactNode;
  shopSwitcher?: ReactNode;
  sections: AdminNavSection[];
  footerItem?: AdminNavItem;
  className?: string;
};

function AdminSidebar({
  activeId,
  onNavigate,
  brand,
  shopSwitcher,
  sections,
  footerItem,
  className,
}: AdminSidebarProps) {
  return (
    <aside
      data-slot="admin-sidebar"
      className={cn(
        'fixed inset-y-0 left-0 z-10 flex w-16 flex-col border-r border-gray-200 bg-white sm:w-51.25 lg:w-58',
        className
      )}
    >
      <div className="flex h-16.5 items-center justify-center border-b border-gray-200 px-0 text-[17px] font-bold tracking-tight sm:justify-start sm:px-6.25">
        {brand}
      </div>

      {shopSwitcher != null && (
        <div className="hidden sm:block">{shopSwitcher}</div>
      )}

      <nav className="flex-1 overflow-y-auto px-2 py-2 sm:px-2.5">
        {sections.map((section, index) => (
          <div key={section.label ?? index}>
            {section.label != null && (
              <div className="hidden px-3 pt-3.25 pb-1.75 text-[10px] font-bold tracking-wide text-gray-400 sm:block">
                {section.label}
              </div>
            )}
            {section.items.map((item) => (
              <AdminNavLink
                key={item.id}
                item={item}
                active={item.id === activeId}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      {footerItem != null && (
        <div className="mt-auto border-t border-gray-200 px-2.5 pt-3.5 pb-5">
          <AdminNavLink
            item={footerItem}
            active={footerItem.id === activeId}
            onNavigate={onNavigate}
          />
        </div>
      )}
    </aside>
  );
}

type AdminNavLinkProps = {
  item: AdminNavItem;
  active: boolean;
  onNavigate?: (id: string) => void;
};

function AdminNavLink({ item, active, onNavigate }: AdminNavLinkProps) {
  const className = cn(
    'flex h-10.5 w-full items-center justify-center gap-3 rounded-md px-0 text-[13px] text-gray-600 transition-colors hover:bg-gray-50 sm:justify-start sm:px-3',
    active && 'bg-primary/10 font-semibold text-primary hover:bg-primary/10'
  );

  const content = (
    <>
      {item.icon != null && (
        <span className="w-4.5 shrink-0 text-center text-base">{item.icon}</span>
      )}
      <span className="hidden truncate sm:inline">{item.label}</span>
      {item.hasSubmenu && (
        <span className="ml-auto hidden text-gray-400 sm:inline">⌄</span>
      )}
    </>
  );

  const handleClick = () => onNavigate?.(item.id);

  if (item.href) {
    return (
      <Link href={item.href} className={className} onClick={handleClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={cn(className, 'text-left')} onClick={handleClick}>
      {content}
    </button>
  );
}

export { AdminSidebar };
export type { AdminSidebarProps };
