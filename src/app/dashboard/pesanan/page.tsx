import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { OrdersManager } from "@/components/features/dashboard/orders-manager";
import { getAdminOrders } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Pesanan & Transaksi",
  description:
    "Verifikasi pembayaran QRIS, alokasikan stok akun digital, dan kelola transaksi masuk subapps.",
};

async function LiveOrdersManager() {
  await requireAdminSession();
  const orders = await getAdminOrders();
  return <OrdersManager initialOrders={orders} />;
}

export default function DashboardOrdersPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveOrdersManager />
    </Suspense>
  );
}
