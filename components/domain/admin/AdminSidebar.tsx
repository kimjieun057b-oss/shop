'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';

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

function findParentIdOf(sections: AdminNavSection[], activeId: string): string | undefined {
  for (const section of sections) {
    for (const item of section.items) {
      if (item.children?.some((child) => child.id === activeId)) {
        return item.id;
      }
    }
  }
  return undefined;
}

function AdminSidebar({
  activeId,
  onNavigate,
  brand,
  shopSwitcher,
  sections,
  footerItem,
  className,
}: AdminSidebarProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const parentId = findParentIdOf(sections, activeId);
    return new Set(parentId ? [parentId] : []);
  });

  // 활성 메뉴가 바뀔 때 해당 항목이 속한 하위 메뉴는 자동으로 펼쳐 보여준다.
  // (렌더 중 이전 activeId와 비교해 변경을 감지하는 React 권장 패턴: effect 안에서
  // setState를 호출하지 않도록 한다.)
  const [prevActiveId, setPrevActiveId] = useState(activeId);
  if (activeId !== prevActiveId) {
    setPrevActiveId(activeId);
    const parentId = findParentIdOf(sections, activeId);
    if (parentId && !expandedIds.has(parentId)) {
      setExpandedIds(new Set(expandedIds).add(parentId));
    }
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <aside
      data-slot="admin-sidebar"
      className={cn(
        'fixed inset-y-0 left-0 z-10 flex w-16 flex-col border-r border-white/10 bg-sidebar sm:w-51.25 lg:w-58',
        className
      )}
    >
      <div className="flex h-16.5 items-center justify-center border-b border-white/10 px-0 text-lg font-bold tracking-tight text-gray-100 sm:justify-start sm:px-6.25">
        {brand}
      </div>

      {shopSwitcher != null && (
        <div className="hidden sm:block">{shopSwitcher}</div>
      )}

      <nav className="flex-1 overflow-y-auto px-2 py-2 sm:px-2.5">
        {sections.map((section, index) => (
          <div key={section.label ?? index}>
            {section.label != null && (
              <div className="hidden px-3 pt-3.25 pb-1.75 text-sm font-bold tracking-wide text-gray-500 sm:block">
                {section.label}
              </div>
            )}
            {section.items.map((item) =>
              item.children && item.children.length > 0 ? (
                <AdminNavGroup
                  key={item.id}
                  item={item}
                  activeId={activeId}
                  expanded={expandedIds.has(item.id)}
                  onToggle={() => toggleExpanded(item.id)}
                  onNavigate={onNavigate}
                />
              ) : (
                <AdminNavLink
                  key={item.id}
                  item={item}
                  active={item.id === activeId}
                  onNavigate={onNavigate}
                />
              )
            )}
          </div>
        ))}
      </nav>

      {footerItem != null && (
        <div className="mt-auto border-t border-white/10 px-2.5 pt-3.5 pb-5">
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

type AdminNavGroupProps = {
  item: AdminNavItem;
  activeId: string;
  expanded: boolean;
  onToggle: () => void;
  onNavigate?: (id: string) => void;
};

// 하위 메뉴가 있는 항목(주문관리/상품관리 등): 클릭하면 이동 대신 펼침/접힘만 토글한다.
function AdminNavGroup({ item, activeId, expanded, onToggle, onNavigate }: AdminNavGroupProps) {
  const isChildActive = item.children?.some((child) => child.id === activeId) ?? false;

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className={cn(
          'flex h-10.5 w-full items-center justify-center gap-3 rounded-md px-0 text-left text-sm text-gray-300 transition-colors hover:bg-white/5 sm:justify-start sm:px-3',
          // 하위 카테고리가 선택된 상태: 배경·색상 변경 없이 흰색 글자의 굵기·불투명도만 올려 강조한다.
          isChildActive && 'font-semibold text-white'
        )}
      >
        {item.icon != null && (
          <span className="w-4.5 shrink-0 text-center text-sm">{item.icon}</span>
        )}
        <span className="hidden truncate sm:inline">{item.label}</span>
        <span
          aria-hidden
          className={cn(
            'ml-auto hidden transition-transform sm:inline-flex',
            expanded && 'rotate-180'
          )}
        >
          <Image src="/icons/chevron-down.svg" alt="" width={16} height={16} />
        </span>
      </button>

      {expanded && (
        <div className="hidden flex-col gap-0.5 py-0.5 pl-7 sm:flex">
          {item.children?.map((child) => (
            <AdminNavLink
              key={child.id}
              item={child}
              active={child.id === activeId}
              onNavigate={onNavigate}
              compact
            />
          ))}
        </div>
      )}
    </div>
  );
}

type AdminNavLinkProps = {
  item: AdminNavItem;
  active: boolean;
  onNavigate?: (id: string) => void;
  compact?: boolean;
};

function AdminNavLink({ item, active, onNavigate, compact }: AdminNavLinkProps) {
  const className = cn(
    'flex items-center gap-3 rounded-md text-sm transition-colors hover:bg-white/5',
    compact ? 'h-9 w-full px-3 text-gray-400' : 'h-10.5 w-full justify-center px-0 text-gray-300 sm:justify-start sm:px-3',
    // 하위 카테고리(compact)는 배경 없이 흰 글자의 굵기·불투명도만, 1단 메뉴는 옅은 흰색 배경도 함께 강조한다.
    active &&
      (compact
        ? 'font-semibold text-white'
        : 'bg-white/10 font-semibold text-white hover:bg-white/10')
  );

  const content = (
    <>
      {item.icon != null && (
        <span className="w-4.5 shrink-0 text-center text-sm">{item.icon}</span>
      )}
      <span className="hidden truncate sm:inline">{item.label}</span>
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
