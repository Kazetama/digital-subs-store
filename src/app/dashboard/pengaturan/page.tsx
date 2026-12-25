import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { SettingsManager } from "@/components/features/dashboard/settings-manager";
import { getAdminStoreSettings } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Pengaturan & QRIS",
  description:
    "Atur gambar QRIS toko, nomor WhatsApp admin, aturan loyalti, dan kata sandi admin.",
};

async function LiveSettingsManager() {
  const session = await requireAdminSession();
  const settings = await getAdminStoreSettings();

  return <SettingsManager initialSettings={settings} session={session} />;
}

export default function DashboardSettingsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveSettingsManager />
    </Suspense>
  );
}
