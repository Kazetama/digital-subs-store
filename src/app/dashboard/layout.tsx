import type * as React from "react";

import { PageShell } from "@/components/common/page-shell";
import { DashboardShell } from "@/components/features/dashboard/dashboard-shell";

export default function DashboardLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <PageShell>
      <DashboardShell>{children}</DashboardShell>
    </PageShell>
  );
}
