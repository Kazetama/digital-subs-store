import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

import { PageShell } from "@/components/common/page-shell";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <PageShell>
      <Suspense fallback={<div className="h-18" />}>
        <Navbar />
      </Suspense>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-20 sm:px-6">
        <div className="w-full max-w-md rounded-3xl border border-border/70 bg-card/85 p-8 text-center shadow-sm backdrop-blur-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <SearchX className="size-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-foreground">
            Halaman Tidak Ditemukan
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Produk atau halaman yang kamu cari tidak tersedia atau sudah
            dipindahkan.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 rounded-full px-6 text-xs font-semibold"
              )}
            >
              <ArrowLeft className="size-4" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
