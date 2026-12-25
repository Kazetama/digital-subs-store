import { Suspense } from "react";
import type { Metadata } from "next";

import { ContentManager } from "@/components/features/dashboard/content-manager";
import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { getAdminBanners, getAdminReviews } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Banner & Ulasan",
  description: "Kelola banner hero beranda dan testimoni pelanggan subapps.",
};

async function LiveContentManager() {
  await requireAdminSession();
  const [banners, reviews] = await Promise.all([
    getAdminBanners(),
    getAdminReviews(),
  ]);

  return <ContentManager initialBanners={banners} initialReviews={reviews} />;
}

export default function DashboardContentPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveContentManager />
    </Suspense>
  );
}
