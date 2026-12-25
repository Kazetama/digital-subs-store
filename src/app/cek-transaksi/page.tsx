import { Suspense } from "react";
import type { Metadata } from "next";

import { PageShell } from "@/components/common/page-shell";
import { TransactionTracker } from "@/components/features/transactions/transaction-tracker";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getPublicStoreSettings,
  getRecentPublicTransactions,
} from "@/lib/server/storefront";

export const metadata: Metadata = {
  title: "Cek Transaksi",
  description:
    "Lacak pesanan aplikasi langganan premium kamu dengan nomor invoice di subapps.",
};

function TrackerSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-64 w-full rounded-3xl" />
      <Skeleton className="h-80 w-full rounded-2xl" />
    </div>
  );
}

async function LiveTransactionTracker() {
  const [recentTransactions, settings] = await Promise.all([
    getRecentPublicTransactions(10),
    getPublicStoreSettings(),
  ]);

  return (
    <>
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-6">
        <TransactionTracker
          recentTransactions={recentTransactions}
          settings={settings}
        />
      </main>
      <Footer settings={settings} />
    </>
  );
}

export default function CekTransaksiPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="h-18" />}>
        <Navbar />
      </Suspense>

      <Suspense
        fallback={
          <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-6">
            <TrackerSkeleton />
          </main>
        }
      >
        <LiveTransactionTracker />
      </Suspense>
    </PageShell>
  );
}
