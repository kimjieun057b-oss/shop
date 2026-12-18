'use client';

import { Menu } from '@base-ui/react/menu';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

import { AdminSidebar, AdminToast, AdminTopbar } from '@/components/domain/admin';
import { useAdminToast } from '@/hooks/useAdminToast';

import { AdminToastProvider } from './admin-toast-context';
import {
  ADMIN_NAV_SECTIONS,
  ADMIN_SETTINGS_ITEM,
  LOGIN_PATH,
  findAdminNavItem,
  findAdminNavItemByHref,
} from './nav-config';

// 관리자 계정 메뉴(토픽바 우측 "관리자 ⌄"). 로그아웃 외 항목은 아직 없다.
function AdminProfileMenu({ onLogout }: { onLogout: () => void }) {
  return (
    <Menu.Root>
      <Menu.Trigger className="flex items-center gap-1 outline-none select-none">
        <span className="mr-0.75 flex size-7.25 items-center justify-center rounded-full bg-gray-100">
          ●
        </span>
        관리자
        <Image src="/icons/chevron-down.svg" alt="" width={16} height={16} aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-50">
          <Menu.Popup className="min-w-32 origin-(--transform-origin) overflow-hidden rounded-md border border-gray-200 bg-white p-1 text-sm shadow-lg outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Menu.Item
              onClick={onLogout}
              className="flex w-full cursor-pointer items-center rounded px-3 py-2 text-gray-700 outline-none select-none hover:bg-gray-100 focus:bg-gray-100"
            >
              로그아웃
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

// 데모의 sidebar(고정 232px→205px→64px)·topbar(66px) 레이아웃 셸을 그대로 옮긴 래퍼.
// 아직 실제 페이지가 없는 메뉴(href 없음)는 클릭해도 이동하지 않고 토스트만 띄운다
// (데모의 activate()/notify() 스텁 동작과 동일).
function AdminShellClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { message, showToast } = useAdminToast();

  const activeId =
    findAdminNavItemByHref(pathname ?? '', searchParams.toString())?.id ?? 'dashboard';
  const activeLabel = findAdminNavItem(activeId)?.label ?? '대시보드';

  const handleNavigate = (id: string) => {
    const item = findAdminNavItem(id);
    if (item && !item.href) {
      showToast(`${item.label} 화면은 메뉴 구조 확인용 데모입니다.`);
    }
  };

  // 실제 세션은 없는 데모 환경이라, 로그아웃은 안내 토스트 후 로그인 화면으로 보낸다.
  const handleLogout = () => {
    showToast('로그아웃되었습니다.');
    router.push(LOGIN_PATH);
  };

  // 로그인 화면은 사이드바·탑바 없이 단독 페이지로 보여준다.
  if (pathname === LOGIN_PATH) {
    return (
      <AdminToastProvider value={{ showToast }}>
        <div className="min-h-screen bg-gray-50">
          {children}
          <AdminToast message={message} />
        </div>
      </AdminToastProvider>
    );
  }

  return (
    <AdminToastProvider value={{ showToast }}>
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar
          activeId={activeId}
          onNavigate={handleNavigate}
          brand={
            <>
              <span className="mr-2.5 flex size-6.25 items-center justify-center rounded-lg bg-white text-sm font-bold text-sidebar">
                S
              </span>
              <span className="hidden sm:inline">STORE ADMIN</span>
            </>
          }
          shopSwitcher={
            <div className="mx-3.75 mt-4.75 mb-3.25 flex items-center justify-between rounded-lg border border-white/10 p-3 text-sm text-gray-200">
              <div>
                <small className="mb-0.75 block text-sm text-gray-400">
                  관리 중인 쇼핑몰
                </small>
                브랜드 스토어
              </div>
              <Image src="/icons/chevron-down.svg" alt="" width={16} height={16} aria-hidden />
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
                <AdminProfileMenu onLogout={handleLogout} />
              </>
            }
          />

          <main className="mx-auto max-w-360 px-3.25 py-5.5 sm:px-5.5 sm:py-6.5 lg:px-9 lg:pt-7.75 lg:pb-12">
            {children}
          </main>
        </div>

        <AdminToast message={message} />
      </div>
    </AdminToastProvider>
  );
}

export { AdminShellClient };
