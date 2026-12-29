import type { ReactNode } from 'react';

import { MypageSidebar } from './_components/MypageSidebar';

export default function MypageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-300 px-4 py-10 sm:px-6 sm:py-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
        <MypageSidebar />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
