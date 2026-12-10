import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AdminShellClient } from './_components/AdminShellClient';

export const metadata: Metadata = {
  title: '스토어 관리자 · 대시보드',
};

export default function OperateAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AdminShellClient>{children}</AdminShellClient>;
}
