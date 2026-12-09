import type { Metadata } from "next";

import { ProductsCrud } from "@/components/features/dashboard/products-crud";

export const metadata: Metadata = {
  title: "Kelola Produk",
  description:
    "Kelola katalog produk aplikasi beserta gambar aplikasi dan banner latar belakang.",
};

export default function DashboardProductsPage() {
  return <ProductsCrud />;
}
