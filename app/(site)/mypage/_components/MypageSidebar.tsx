'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

import { logoutAction } from '../../_actions/auth';

type NavItem = { label: string; href: string };
type NavGroup = { title: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    title: '나의 쇼핑정보',
    items: [
      { label: '주문내역', href: '/mypage/orders' },
      { label: '적립금 내역', href: '/mypage/mileage' },
      { label: '쿠폰 내역', href: '/mypage/coupons' },
      { label: '배송 주소록', href: '/mypage/addresses' },
    ],
  },
  {
    title: '활동 정보',
    items: [
      { label: '최근 본 상품', href: '/mypage/recent-products' },
      { label: '위시리스트', href: '/mypage/wishlist' },
      { label: '나의 리뷰', href: '/mypage/reviews' },
    ],
  },
  {
    title: '고객센터',
    items: [{ label: '1:1 문의', href: '/mypage/inquiries' }],
  },
  {
    title: '나의 정보',
    items: [{ label: '내 정보 수정', href: '/mypage/profile' }],
  },
];

function MypageSidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:block">
        {NAV_GROUPS.map((group, index) => (
          <div
            key={group.title}
            className={cn(
              index < NAV_GROUPS.length - 1 && 'lg:border-b lg:border-neutral-200 lg:pb-7 lg:mb-7'
            )}
          >
            <h4 className="mb-4 text-sm font-semibold text-neutral-900">{group.title}</h4>
            <ul className="flex flex-col gap-3">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'text-sm',
                      isActive(item.href)
                        ? 'font-semibold text-neutral-900'
                        : 'text-neutral-500 hover:text-neutral-900'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {group.title === '나의 정보' && (
                <li>
                  <form action={logoutAction}>
                    <button type="submit" className="text-sm text-neutral-500 hover:text-neutral-900">
                      로그아웃
                    </button>
                  </form>
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}

export { MypageSidebar };
