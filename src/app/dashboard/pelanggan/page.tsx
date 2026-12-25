import { Suspense } from "react";
import type { Metadata } from "next";

import { CustomersManager } from "@/components/features/dashboard/customers-manager";
import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import {
  getAdminCustomers,
  getAdminStoreSettings,
} from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Pelanggan & Loyalti",
  description:
    "Pantau pelanggan setia berdasarkan riwayat pembelian untuk pemberian promo & diskon.",
};

async function LiveCustomersManager() {
  await requireAdminSession();
  const [customers, settings] = await Promise.all([
    getAdminCustomers(),
    getAdminStoreSettings(),
  ]);

  return (
    <CustomersManager
      initialCustomers={customers}
      loyaltyMinOrders={settings.loyaltyMinOrders}
    />
  );
}

export default function DashboardCustomersPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveCustomersManager />
    </Suspense>
  );
}
