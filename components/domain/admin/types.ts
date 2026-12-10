import type { ReactNode } from 'react';

export type AdminNavItem = {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  hasSubmenu?: boolean;
};

export type AdminNavSection = {
  label?: string;
  items: AdminNavItem[];
};
