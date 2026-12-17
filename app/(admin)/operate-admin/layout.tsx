import type { Metadata } from 'next';
import { Suspense } from 'react';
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
  return (
    // AdminShellClient가 useSearchParams()를 쓰므로(서브메뉴 쿼리스트링 매칭),
    // 정적 프리렌더 시 CSR로 빠질 수 있도록 Suspense로 감싼다.
    <Suspense fallback={null}>
      <AdminShellClient>{children}</AdminShellClient>
    </Suspense>
  );
}
