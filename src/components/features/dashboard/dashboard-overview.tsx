import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  ImageIcon,
  Package,
  QrCode,
  ReceiptText,
  TrendingUp,
  Users,
} from "lucide-react";

import { StatusPill } from "@/components/common/status-pill";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah, mapOrderStatusToLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminDashboardOverviewData } from "@/types";

export function DashboardOverview({
  data,
}: {
  readonly data: AdminDashboardOverviewData;
}) {
  return (
    <div className="space-y-6">
      {/* Actionable Setup Alerts */}
      {(!data.qrisConfigured || data.missingMediaProductsCount > 0) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {!data.qrisConfigured && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4">
              <div className="flex items-start gap-3">
                <QrCode className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground sm:text-sm">
                    Gambar QRIS Toko Belum Diunggah
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Unggah QRIS kamu agar langsung muncul saat pembeli checkout.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/pengaturan"
                className={cn(
                  buttonVariants({ size: "xs" }),
                  "shrink-0 rounded-full px-3 text-xs"
                )}
              >
                Upload QRIS
              </Link>
            </div>
          )}

          {data.missingMediaProductsCount > 0 && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4">
              <div className="flex items-start gap-3">
                <ImageIcon className="mt-0.5 size-5 shrink-0 text-sky-600 dark:text-sky-400" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground sm:text-sm">
                    {data.missingMediaProductsCount} Produk Belum Lengkap Gambarnya
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Tambahkan ikon 1:1 &amp; banner 16:6 agar katalog tampil maksimal.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard/produk"
                className={cn(
                  buttonVariants({ variant: "outline", size: "xs" }),
                  "shrink-0 rounded-full px-3 text-xs"
                )}
              >
                Kelola Produk
              </Link>
            </div>
          )}
        </div>
      )}

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Menunggu Verifikasi
            </CardTitle>
            <Clock className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {data.pendingOrdersCount + data.processingOrdersCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {data.pendingOrdersCount} menunggu &bull;{" "}
              {data.processingOrdersCount} diproses
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Total Omzet Berhasil
            </CardTitle>
            <TrendingUp className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-foreground sm:text-2xl">
              {formatRupiah(data.totalRevenue)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Hari ini {formatRupiah(data.todayRevenue)} ({data.completedOrdersCount}{" "}
              sukses)
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Produk &amp; Kategori
            </CardTitle>
            <Package className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {data.activeProductsCount}/{data.totalProductsCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Aktif di {data.totalCategoriesCount} kategori
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              Pelanggan &amp; Loyalti
            </CardTitle>
            <Users className="size-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-foreground">
              {data.totalCustomersCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {data.loyalCustomersCount} pelanggan setia &bull;{" "}
              {data.activeVouchersCount} voucher aktif
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Operational Split: Orders Queue + Low Stock Alert */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pending & Recent Orders */}
        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-sm lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm font-bold sm:text-base">
                <ReceiptText className="size-4 text-primary" />
                <span>
                  {data.pendingOrders.length > 0
                    ? "Pesanan Perlu Tindakan"
                    : "Transaksi Terbaru"}
                </span>
              </CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {data.pendingOrders.length > 0
                  ? "Verifikasi bukti QRIS dari WhatsApp lalu selesaikan pesanan."
                  : "Semua pesanan masuk sudah terproses dengan baik."}
              </p>
            </div>
            <Link
              href="/dashboard/pesanan"
              className={cn(
                buttonVariants({ variant: "outline", size: "xs" }),
                "rounded-full px-3 text-xs"
              )}
            >
              <span>Kelola Semua</span>
              <ArrowRight className="size-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(data.pendingOrders.length > 0
              ? data.pendingOrders
              : data.recentOrders
            ).length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 py-10 text-center text-xs text-muted-foreground">
                Belum ada pesanan masuk.
              </div>
            ) : (
              (data.pendingOrders.length > 0
                ? data.pendingOrders
                : data.recentOrders
              ).map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/pesanan?invoice=${encodeURIComponent(order.invoiceCode)}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/70 px-3.5 py-2.5 transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-foreground">
                        {order.invoiceCode}
                      </span>
                      <StatusPill status={mapOrderStatusToLabel(order.status)} />
                    </div>
                    <p className="truncate text-xs font-medium text-foreground/90">
                      {order.packageName} ({order.quantity}x)
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {order.customerEmail}
                      {order.customerWhatsapp
                        ? ` • ${order.customerWhatsapp}`
                        : ""}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-bold text-foreground">
                      {formatRupiah(order.total)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {order.createdAt}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-sm lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm font-bold sm:text-base">
                <AlertTriangle className="size-4 text-amber-500" />
                <span>Stok Menipis / Habis</span>
              </CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Paket aktif dengan sisa stok &le; 2.
              </p>
            </div>
            <Link
              href="/dashboard/produk"
              className={cn(
                buttonVariants({ variant: "outline", size: "xs" }),
                "rounded-full px-3 text-xs"
              )}
            >
              <span>Restock</span>
              <ArrowRight className="size-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.lowStockItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/70 py-10 text-center text-xs text-muted-foreground">
                Semua stok paket aman (&gt; 2).
              </div>
            ) : (
              data.lowStockItems.map((item) => (
                <div
                  key={item.packageId}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/70 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {item.packageName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {item.productName} &bull;{" "}
                      {item.fulfillmentMode === "credential_pool"
                        ? "Stok Akun"
                        : "Slot Invite"}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "shrink-0 text-[10px] font-bold",
                      item.stock === 0
                        ? "border-rose-500/35 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        : "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    )}
                  >
                    {item.stock === 0 ? "Habis (0)" : `Sisa ${item.stock}`}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
