import { getAdminUsers } from '@/lib/db/admin-users';
import { getStoreSettings } from '@/lib/db/settings';

import { SettingsPageClient } from './_components/SettingsPageClient';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const [settings, operators] = await Promise.all([getStoreSettings(), getAdminUsers()]);

  return <SettingsPageClient settings={settings} operators={operators} />;
}
