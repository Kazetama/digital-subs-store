import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardOverview } from "@/components/features/dashboard/dashboard-overview";
import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { getAdminDashboardOverview } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Ringkasan operasional toko aplikasi langganan premium subapps.",
};

async function LiveDashboardOverview() {
  await requireAdminSession();
  const data = await getAdminDashboardOverview();
  return <DashboardOverview data={data} />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveDashboardOverview />
    </Suspense>
  );
}
