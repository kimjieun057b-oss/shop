import type { AdminNavItem, AdminNavSection } from '@/components/domain/admin';

export const DASHBOARD_PATH = '/operate-admin';
export const ORDERS_PATH = '/operate-admin/orders';
export const SHIPPING_PATH = '/operate-admin/shipping';
export const MEMBERS_PATH = '/operate-admin/members';
export const PRODUCTS_PATH = '/operate-admin/products';
export const CS_PATH = '/operate-admin/cs';
export const NOTICES_PATH = '/operate-admin/notices';

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    label: '쇼핑몰 운영',
    items: [
      { id: 'dashboard', label: '대시보드', href: DASHBOARD_PATH, icon: '▦' },
      { id: 'orders', label: '주문관리', href: ORDERS_PATH, icon: '▤', hasSubmenu: true },
      { id: 'shipping', label: '배송관리', href: SHIPPING_PATH, icon: '▱' },
      { id: 'products', label: '상품관리', href: PRODUCTS_PATH, icon: '▧', hasSubmenu: true },
      { id: 'members', label: '회원관리', href: MEMBERS_PATH, icon: '♙' },
    ],
  },
  {
    label: '고객 및 콘텐츠',
    items: [
      { id: 'cs', label: 'CS관리', href: CS_PATH, icon: '▢' },
      { id: 'notices', label: '공지사항관리', href: NOTICES_PATH, icon: '▤' },
    ],
  },
];

export const ADMIN_SETTINGS_ITEM: AdminNavItem = {
  id: 'settings',
  label: '환경설정',
  icon: '⚙',
};

const ALL_ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_SECTIONS.flatMap(
  (section) => section.items
).concat(ADMIN_SETTINGS_ITEM);

export function findAdminNavItem(id: string): AdminNavItem | undefined {
  return ALL_ADMIN_NAV_ITEMS.find((item) => item.id === id);
}

export function findAdminNavItemByHref(href: string): AdminNavItem | undefined {
  return ALL_ADMIN_NAV_ITEMS.find((item) => item.href === href);
}
