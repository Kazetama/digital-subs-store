import type { Metadata } from "next";

import { CategoriesCrud } from "@/components/features/dashboard/categories-crud";

export const metadata: Metadata = {
  title: "Kelola Kategori",
  description: "Kelola kategori aplikasi langganan premium di subapps.",
};

export default function DashboardCategoriesPage() {
  return <CategoriesCrud />;
}
