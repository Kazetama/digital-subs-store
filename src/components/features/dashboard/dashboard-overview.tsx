import Link from "next/link";
import {
  ArrowRight,
  FolderKanban,
  KeyRound,
  Layers3,
  Package,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getDashboardInventorySummary,
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_PRODUCTS,
} from "@/data/dashboard";

const INVENTORY_SUMMARY = getDashboardInventorySummary(INITIAL_ADMIN_PRODUCTS);

const QUICK_MODULES = [
  {
    href: "/dashboard/kategori",
    title: "Kelola Kategori",
    description:
      "Atur kategori aplikasi langganan, slug, urutan tampil, dan status aktif.",
    count: `${INITIAL_ADMIN_CATEGORIES.length} Kategori`,
    icon: FolderKanban,
  },
  {
    href: "/dashboard/produk",
    title: "Produk, Paket & Stok Akun",
    description:
      "Tambah produk baru (misal YT Music) beserta gambar, banner, paket layanan, dan stok akun digital sekaligus dalam 1 halaman.",
    count: `${INVENTORY_SUMMARY.totalProducts} Produk • ${INVENTORY_SUMMARY.totalPackages} Paket • ${INVENTORY_SUMMARY.totalAvailableStocks} Stok Tersedia`,
    icon: Package,
  },
] as const;

export function DashboardOverview() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Ringkasan Toko subapps
        </h1>
        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Kelola kategori serta produk, gambar aplikasi, banner latar belakang,
          paket layanan, dan stok akun digital dalam satu alur kerja terpadu.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/70 bg-card/85 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Kategori
            </CardTitle>
            <FolderKanban className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {INITIAL_ADMIN_CATEGORIES.length}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Semua kategori aktif
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/85 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Produk
            </CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {INVENTORY_SUMMARY.totalProducts}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Siap diisi gambar &amp; banner
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/85 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Paket Layanan
            </CardTitle>
            <Layers3 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {INVENTORY_SUMMARY.totalPackages}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Private, Sharing &amp; Family
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/85 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Stok Akun Tersedia
            </CardTitle>
            <KeyRound className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {INVENTORY_SUMMARY.totalAvailableStocks}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Dari {INVENTORY_SUMMARY.totalStocks} total entri stok
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Navigation Shortcuts */}
      <div className="space-y-3">
        <h2 className="text-base font-bold tracking-tight text-foreground">
          Modul Pengelolaan Aktif
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {QUICK_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex items-start justify-between gap-4 rounded-2xl border border-border/70 bg-card/85 p-5 shadow-xs backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary">
                      {mod.title}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {mod.description}
                    </p>
                    <p className="pt-1 text-[11px] font-semibold text-foreground/80">
                      {mod.count}
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
