import type { Metadata } from "next";

import { PageShell } from "@/components/common/page-shell";
import { TransactionTracker } from "@/components/features/transactions/transaction-tracker";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: "Cek Transaksi",
  description:
    "Lacak pesanan aplikasi langganan premium kamu dengan nomor invoice di subapps.",
};

export default function CekTransaksiPage() {
  return (
    <PageShell>
      <Navbar />

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-16 sm:px-6">
        <TransactionTracker />
      </main>

      <Footer />
    </PageShell>
  );
}
