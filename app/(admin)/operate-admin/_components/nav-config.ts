import type { AdminNavItem, AdminNavSection } from '@/components/domain/admin';

export const DASHBOARD_PATH = '/operate-admin';
export const ORDERS_PATH = '/operate-admin/orders';
export const SHIPPING_PATH = '/operate-admin/shipping';
export const MEMBERS_PATH = '/operate-admin/members';
export const PRODUCTS_PATH = '/operate-admin/products';
export const CS_PATH = '/operate-admin/cs';
export const REVIEWS_PATH = '/operate-admin/reviews';
export const NOTICES_PATH = '/operate-admin/notices';
export const FAQS_PATH = '/operate-admin/faqs';
export const POPUPS_PATH = '/operate-admin/popups';
export const EVENTS_PATH = '/operate-admin/events';
export const COUPONS_PATH = '/operate-admin/coupons';
export const SETTINGS_PATH = '/operate-admin/settings';
export const LOGIN_PATH = '/operate-admin/login';

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    label: '쇼핑몰 운영',
    items: [
      { id: 'dashboard', label: '대시보드', href: DASHBOARD_PATH, icon: '▦' },
      {
        id: 'orders',
        label: '주문관리',
        icon: '▤',
        children: [
          { id: 'orders-all', label: '전체 주문', href: ORDERS_PATH },
          { id: 'orders-shipping-prep', label: '배송 준비', href: `${ORDERS_PATH}?status=배송준비` },
          { id: 'orders-cancel-refund', label: '취소·환불', href: `${ORDERS_PATH}?status=취소요청` },
        ],
      },
      { id: 'shipping', label: '배송관리', href: SHIPPING_PATH, icon: '▱' },
      {
        id: 'products',
        label: '상품관리',
        icon: '▧',
        children: [
          { id: 'products-list', label: '상품 목록', href: PRODUCTS_PATH },
          { id: 'products-new', label: '상품 등록', href: `${PRODUCTS_PATH}/new` },
          { id: 'products-categories', label: '카테고리 관리', href: `${PRODUCTS_PATH}/categories` },
        ],
      },
      { id: 'members', label: '회원관리', href: MEMBERS_PATH, icon: '♙' },
    ],
  },
  {
    label: '고객 및 콘텐츠',
    items: [
      { id: 'cs', label: 'CS관리', href: CS_PATH, icon: '▢' },
      { id: 'reviews', label: '리뷰관리', href: REVIEWS_PATH, icon: '★' },
      { id: 'notices', label: '공지사항관리', href: NOTICES_PATH, icon: '▤' },
      { id: 'faqs', label: 'FAQ관리', href: FAQS_PATH, icon: '？' },
    ],
  },
  {
    label: '마케팅',
    items: [
      { id: 'popups', label: '팝업관리', href: POPUPS_PATH, icon: '❐' },
      { id: 'events', label: '이벤트관리', href: EVENTS_PATH, icon: '✦' },
      { id: 'coupons', label: '쿠폰관리', href: COUPONS_PATH, icon: '％' },
    ],
  },
];

export const ADMIN_SETTINGS_ITEM: AdminNavItem = {
  id: 'settings',
  label: '환경설정',
  href: SETTINGS_PATH,
  icon: '⚙',
};

function flattenNavItems(items: AdminNavItem[]): AdminNavItem[] {
  return items.flatMap((item) => [item, ...(item.children ?? [])]);
}

const ALL_ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_SECTIONS.flatMap((section) =>
  flattenNavItems(section.items)
).concat(ADMIN_SETTINGS_ITEM);

export function findAdminNavItem(id: string): AdminNavItem | undefined {
  return ALL_ADMIN_NAV_ITEMS.find((item) => item.id === id);
}

// pathname(+search)으로 활성 메뉴 항목을 찾는다. 서브메뉴 href는 쿼리스트링을 포함하므로
// 쿼리까지 포함한 전체 경로를 먼저 보고, 다음으로 쿼리 없는 경로, 마지막으로 등록되지 않은
// 하위 경로(예: 상품 수정 /products/123/edit)는 가장 가까운 상위 메뉴로 매칭한다.
export function findAdminNavItemByHref(
  pathname: string,
  search?: string
): AdminNavItem | undefined {
  // search는 useSearchParams().toString() 결과라 한글 등이 퍼센트 인코딩되어 있다.
  // nav-config의 href는 인코딩 없이 원문(한글)으로 적어뒀으므로 비교 전에 디코딩한다.
  const decodedSearch = search ? decodeURIComponent(search) : '';
  const fullPath = decodedSearch ? `${pathname}?${decodedSearch}` : pathname;

  const exactWithQuery = ALL_ADMIN_NAV_ITEMS.find((item) => item.href === fullPath);
  if (exactWithQuery) return exactWithQuery;

  const exactPath = ALL_ADMIN_NAV_ITEMS.find((item) => item.href === pathname);
  if (exactPath) return exactPath;

  const prefixMatches = ALL_ADMIN_NAV_ITEMS.filter(
    (item) => item.href && pathname.startsWith(`${item.href}/`)
  ).sort((a, b) => (b.href?.length ?? 0) - (a.href?.length ?? 0));

  return prefixMatches[0];
}

// activeId가 어떤 부모 메뉴의 하위 항목인지 찾는다. 사이드바에서 해당 부모를 자동으로
// 펼쳐 보여주기 위해 쓴다.
export function findParentNavItemId(activeId: string): string | undefined {
  for (const section of ADMIN_NAV_SECTIONS) {
    for (const item of section.items) {
      if (item.children?.some((child) => child.id === activeId)) {
        return item.id;
      }
    }
  }
  return undefined;
}
