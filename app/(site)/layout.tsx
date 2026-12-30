import type { ReactNode } from 'react';

import { getSessionUser } from '@/lib/auth/session';
import { getCartItems } from '@/lib/db/cart';
import { getCategoryOptions } from '@/lib/db/categories';
import { getStoreSettings } from '@/lib/db/settings';

import { Footer } from './_components/Footer';
import { Header } from './_components/Header';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [user, categories, settings] = await Promise.all([
    getSessionUser(),
    getCategoryOptions(),
    getStoreSettings(),
  ]);
  const cartItems = user ? await getCartItems(user.id) : [];

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <Header
        siteName={settings.storeName || '쇼핑몰'}
        categories={categories}
        userName={user?.name ?? null}
        cartCount={cartItems.length}
      />
      <main className="flex-1">{children}</main>
      <Footer
        storeName={settings.storeName || '쇼핑몰'}
        ownerName={settings.ownerName}
        businessNo={settings.businessNo}
        mailOrderBusinessNo={settings.mailOrderBusinessNo}
        csPhone={settings.csPhone}
        csHours={settings.csHours}
        csEmail={settings.csEmail}
      />
    </div>
  );
}
