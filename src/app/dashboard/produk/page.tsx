import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardPageSkeleton } from "@/components/features/dashboard/dashboard-page-skeleton";
import { ProductsCrud } from "@/components/features/dashboard/products-crud";
import { getAdminCategories, getAdminProducts } from "@/lib/server/admin-data";
import { requireAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Kelola Produk",
  description:
    "Kelola katalog produk aplikasi beserta gambar aplikasi, banner latar belakang, paket, dan stok akun digital.",
};

async function LiveProductsCrud() {
  await requireAdminSession();
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);
  return <ProductsCrud initialProducts={products} categories={categories} />;
}

export default function DashboardProductsPage() {
  return (
    <Suspense fallback={<DashboardPageSkeleton />}>
      <LiveProductsCrud />
    </Suspense>
  );
}
