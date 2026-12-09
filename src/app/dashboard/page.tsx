import type { Metadata } from "next";

import { DashboardOverview } from "@/components/features/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Ringkasan pengelolaan toko aplikasi langganan premium subapps.",
};

export default function DashboardPage() {
  return <DashboardOverview />;
}
