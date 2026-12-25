import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { VouchersCrud } from "@/components/features/dashboard/vouchers-crud";
import { getAdminVouchers } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Voucher Promo",
  description: "Kelola kode voucher promo dan diskon pelanggan setia subapps.",
};

async function LiveVouchersCrud() {
  await requireAdminSession();
  const vouchers = await getAdminVouchers();
  return <VouchersCrud initialVouchers={vouchers} />;
}

export default function DashboardVouchersPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveVouchersCrud />
    </Suspense>
  );
}
