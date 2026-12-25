import { Suspense } from "react";
import type { Metadata } from "next";

import { CategoriesCrud } from "@/components/features/dashboard/categories-crud";
import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { getAdminCategories } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Kelola Kategori",
  description: "Kelola kategori aplikasi langganan premium di subapps.",
};

async function LiveCategoriesCrud() {
  await requireAdminSession();
  const categories = await getAdminCategories();
  return <CategoriesCrud initialCategories={categories} />;
}

export default function DashboardCategoriesPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveCategoriesCrud />
    </Suspense>
  );
}
