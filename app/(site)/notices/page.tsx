import type { Metadata } from 'next';
import Link from 'next/link';

import { getPublicNotices } from '@/lib/db/notices';

export const metadata: Metadata = {
  title: '공지사항',
};

export const dynamic = 'force-dynamic';

function formatDate(value: string) {
  return value.slice(0, 10).replaceAll('-', '.');
}

export default async function NoticesPage() {
  const notices = await getPublicNotices();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <h1 className="mb-8 text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
        공지사항
      </h1>

      {notices.length === 0 ? (
        <p className="py-24 text-center text-sm text-neutral-500">등록된 공지사항이 없습니다.</p>
      ) : (
        <ul className="border-t border-neutral-200">
          {notices.map((notice) => (
            <li key={notice.id} className="border-b border-neutral-200">
              <Link
                href={`/notices/${notice.id}`}
                className="flex items-center justify-between gap-4 py-4 hover:text-neutral-500"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {notice.isPinned && (
                    <span className="shrink-0 text-xs font-semibold tracking-wide text-neutral-900 uppercase">
                      공지
                    </span>
                  )}
                  <span className="truncate text-sm text-neutral-900">{notice.title}</span>
                </span>
                <span className="shrink-0 text-xs text-neutral-400">{formatDate(notice.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
