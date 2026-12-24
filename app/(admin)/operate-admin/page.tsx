import { getDashboardSummary, getSalesTrend } from '@/lib/db/dashboard';
import { getRecentOrdersForDashboard, getTopSellingProductsThisMonth } from '@/lib/db/orders';
import { getRecentProductsForDashboard } from '@/lib/db/products';

import { DashboardPageClient } from './_components/DashboardPageClient';

export const dynamic = 'force-dynamic';

export default async function OperateAdminDashboardPage() {
  const [summary, salesData, recentOrders, recentProducts, topProducts] = await Promise.all([
    getDashboardSummary(),
    getSalesTrend(),
    getRecentOrdersForDashboard(4),
    getRecentProductsForDashboard(3),
    getTopSellingProductsThisMonth(5),
  ]);

  return (
    <DashboardPageClient
      summary={summary}
      salesData={salesData}
      recentOrders={recentOrders}
      recentProducts={recentProducts}
      topProducts={topProducts}
    />
  );
}
