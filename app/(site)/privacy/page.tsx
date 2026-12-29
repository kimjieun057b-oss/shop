import type { Metadata } from 'next';

import { getPolicyDocument } from '@/lib/db/policies';

export const metadata: Metadata = {
  title: '개인정보처리방침',
};

export const dynamic = 'force-dynamic';

export default async function PrivacyPage() {
  const policy = await getPolicyDocument('privacy');

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
      <div className="border-b border-neutral-200 pb-6">
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900 sm:text-2xl">
          {policy.title}
        </h1>
        <p className="mt-2 text-xs text-neutral-400">시행일 {policy.effectiveDate}</p>
      </div>
      <p className="py-8 text-sm leading-relaxed whitespace-pre-line text-neutral-700">
        {policy.content}
      </p>
    </div>
  );
}
