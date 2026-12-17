import type { ReactNode } from 'react';

export type AdminNavItem = {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  // 하위 메뉴가 있으면 href 없이 children만 두고, 클릭 시 펼침/접힘만 토글한다.
  children?: AdminNavItem[];
};

export type AdminNavSection = {
  label?: string;
  items: AdminNavItem[];
};
