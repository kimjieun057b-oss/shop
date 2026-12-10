'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { AdminSidebar, AdminToast, AdminTopbar } from '@/components/domain/admin';
import { useAdminToast } from '@/hooks/useAdminToast';

import { AdminToastProvider } from './admin-toast-context';
import {
  ADMIN_NAV_SECTIONS,
  ADMIN_SETTINGS_ITEM,
  findAdminNavItem,
  findAdminNavItemByHref,
} from './nav-config';

// 데모의 sidebar(고정 232px→205px→64px)·topbar(66px) 레이아웃 셸을 그대로 옮긴 래퍼.
// 아직 실제 페이지가 없는 메뉴(href 없음)는 클릭해도 이동하지 않고 토스트만 띄운다
// (데모의 activate()/notify() 스텁 동작과 동일).
function AdminShellClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { message, showToast } = useAdminToast();

  const activeId = findAdminNavItemByHref(pathname ?? '')?.id ?? 'dashboard';
  const activeLabel = findAdminNavItem(activeId)?.label ?? '대시보드';

  const handleNavigate = (id: string) => {
    const item = findAdminNavItem(id);
    if (item && !item.href) {
      showToast(`${item.label} 화면은 메뉴 구조 확인용 데모입니다.`);
    }
  };

  return (
    <AdminToastProvider value={{ showToast }}>
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar
          activeId={activeId}
          onNavigate={handleNavigate}
          brand={
            <>
              <span className="mr-2.5 flex size-6.25 items-center justify-center rounded-lg bg-gray-900 text-[13px] text-white">
                S
              </span>
              <span className="hidden sm:inline">STORE ADMIN</span>
            </>
          }
          shopSwitcher={
            <div className="mx-3.75 mt-4.75 mb-3.25 flex items-center justify-between rounded-lg border border-gray-200 p-3 text-[13px] text-gray-700">
              <div>
                <small className="mb-0.75 block text-[11px] text-gray-500">
                  관리 중인 쇼핑몰
                </small>
                브랜드 스토어
              </div>
              <span className="text-gray-400">⌄</span>
            </div>
          }
          sections={ADMIN_NAV_SECTIONS}
          footerItem={ADMIN_SETTINGS_ITEM}
        />

        <div className="min-h-screen pl-16 sm:pl-51.25 lg:pl-58">
          <AdminTopbar
            breadcrumbs={[{ label: '관리자' }, { label: activeLabel }]}
            rightSlot={
              <>
                <button
                  type="button"
                  onClick={() =>
                    showToast('쇼핑몰 미리보기는 연결 후 사용할 수 있습니다.')
                  }
                  className="hidden text-gray-600 hover:text-gray-800 sm:inline"
                >
                  ↗ 쇼핑몰 바로가기
                </button>
                <span className="hidden text-gray-200 sm:inline">│</span>
                <span className="flex items-center">
                  <span className="mr-1.75 flex size-7.25 items-center justify-center rounded-full bg-gray-100">
                    ●
                  </span>
                  관리자&nbsp;⌄
                </span>
              </>
            }
          />

          <main className="mx-auto max-w-[1440px] px-3.25 py-5.5 sm:px-5.5 sm:py-6.5 lg:px-9 lg:pt-7.75 lg:pb-12">
            {children}
          </main>
        </div>

        <AdminToast message={message} />
      </div>
    </AdminToastProvider>
  );
}

export { AdminShellClient };
