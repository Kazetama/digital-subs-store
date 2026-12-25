import { Suspense } from "react";
import type * as React from "react";
import { inArray, sql } from "drizzle-orm";

import { PageShell } from "@/components/common/page-shell";
import {
  DashboardShell,
  DashboardSkeleton,
} from "@/components/features/dashboard/dashboard-shell";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { requireAdminSession } from "@/lib/server/auth";

async function AuthenticatedDashboard({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const session = await requireAdminSession();
  const [pendingRow] = await db
    .select({ count: sql<number>`count(*)` })
    .from(orders)
    .where(inArray(orders.status, ["pending", "processing"]));

  return (
    <DashboardShell
      session={session}
      pendingOrdersCount={Number(pendingRow?.count ?? 0)}
    >
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <PageShell>
      <Suspense fallback={<DashboardSkeleton />}>
        <AuthenticatedDashboard>{children}</AuthenticatedDashboard>
      </Suspense>
    </PageShell>
  );
}
