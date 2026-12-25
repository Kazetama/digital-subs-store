"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  KeyRound,
  Loader2,
  MessageCircle,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";

import { StatusPill } from "@/components/common/status-pill";
import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatRupiah, mapOrderStatusToLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buildCustomerDeliveryWhatsAppUrl } from "@/lib/whatsapp";
import type { AdminOrder, OrderStatusCode } from "@/types";

const STATUS_TABS: readonly {
  readonly id: "all" | OrderStatusCode;
  readonly label: string;
}[] = [
  { id: "all", label: "Semua" },
  { id: "pending", label: "Menunggu" },
  { id: "processing", label: "Diproses" },
  { id: "completed", label: "Berhasil" },
  { id: "cancelled", label: "Dibatalkan" },
];

export function OrdersManager({
  initialOrders,
}: {
  readonly initialOrders: readonly AdminOrder[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invoiceFromUrl = searchParams.get("invoice") ?? "";

  const [orders, setOrders] = React.useState<readonly AdminOrder[]>(initialOrders);
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | OrderStatusCode
  >("all");
  const [searchQuery, setSearchQuery] = React.useState(invoiceFromUrl);
  const [pageSize, setPageSize] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);

  const [selectedOrder, setSelectedOrder] = React.useState<AdminOrder | null>(
    () =>
      invoiceFromUrl
        ? (initialOrders.find(
            (o) => o.invoiceCode.toUpperCase() === invoiceFromUrl.toUpperCase()
          ) ?? null)
        : null
  );
  const [notesDraft, setNotesDraft] = React.useState(
    selectedOrder?.adminNotes ?? ""
  );
  const [actionLoading, setActionLoading] = React.useState(false);
  const [actionError, setActionError] = React.useState("");
  const [insufficientStockPrompt, setInsufficientStockPrompt] =
    React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const openOrder = (order: AdminOrder) => {
    setSelectedOrder(order);
    setNotesDraft(order.adminNotes);
    setActionError("");
    setInsufficientStockPrompt(false);
  };

  const counts = React.useMemo(() => {
    let pending = 0;
    let processing = 0;
    let completed = 0;
    let cancelled = 0;
    for (const o of orders) {
      if (o.status === "pending") pending += 1;
      else if (o.status === "processing") processing += 1;
      else if (o.status === "completed") completed += 1;
      else cancelled += 1;
    }
    return { pending, processing, completed, cancelled };
  }, [orders]);

  const filteredOrders = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const matchesQuery =
        !q ||
        o.invoiceCode.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        (o.customerWhatsapp?.toLowerCase().includes(q) ?? false) ||
        o.productName.toLowerCase().includes(q) ||
        o.packageName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedOrders = React.useMemo(
    () =>
      filteredOrders.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredOrders, safePage, pageSize]
  );

  const runOrderAction = async (
    orderId: string,
    action: "set_processing" | "complete" | "cancel" | "update_notes",
    allowWithoutStock = false
  ) => {
    setActionLoading(true);
    setActionError("");
    setInsufficientStockPrompt(false);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          adminNotes: notesDraft,
          allowWithoutStock,
        }),
      });

      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly order?: AdminOrder;
        readonly code?: string;
        readonly error?: string;
      };

      if (!res.ok || !data.ok || !data.order) {
        setActionError(data.error ?? "Gagal memproses pesanan.");
        if (data.code === "INSUFFICIENT_STOCK") {
          setInsufficientStockPrompt(true);
        }
        return;
      }

      const updatedOrder = data.order;
      setOrders((prev) =>
        prev.map((item) => (item.id === updatedOrder.id ? updatedOrder : item))
      );
      setSelectedOrder(updatedOrder);
      setNotesDraft(updatedOrder.adminNotes);
      router.refresh();
    } catch {
      setActionError("Gagal terhubung ke server.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    setActionLoading(true);
    setActionError("");
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setActionError("Gagal menghapus pesanan.");
        return;
      }
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      setSelectedOrder(null);
      router.refresh();
    } finally {
      setActionLoading(false);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const buildDeliveryText = (order: AdminOrder) => {
    const lines = [
      `Halo! Pesanan ${order.invoiceCode} di subapps sudah BERHASIL diproses.`,
      `Produk: ${order.productName}`,
      `Paket: ${order.packageName} (${order.quantity}x)`,
    ];
    if (order.allocatedStocks.length > 0) {
      lines.push("", "Detail Akun / Aktivasi:");
      for (const s of order.allocatedStocks) {
        lines.push(`- ${s.credential}${s.notes ? ` (${s.notes})` : ""}`);
      }
    } else {
      lines.push(
        "",
        "Invite / aktivasi ke email Anda sudah diproses. Silakan cek inbox / folder spam email Anda."
      );
    }
    lines.push("", "Terima kasih sudah berlangganan di subapps!");
    return lines.join("\n");
  };

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Menunggu Bayar</p>
              <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
                {counts.pending}
              </p>
            </div>
            <Clock className="size-5 text-amber-500" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Sedang Diproses</p>
              <p className="mt-1 text-2xl font-bold text-sky-600 dark:text-sky-400">
                {counts.processing}
              </p>
            </div>
            <Sparkles className="size-5 text-sky-500" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Berhasil</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {counts.completed}
              </p>
            </div>
            <CheckCircle2 className="size-5 text-emerald-500" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Dibatalkan</p>
              <p className="mt-1 text-2xl font-bold text-muted-foreground">
                {counts.cancelled}
              </p>
            </div>
            <XCircle className="size-5 text-rose-500" />
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Toolbar + Desktop Table */}
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
        <div className="flex flex-col gap-3 border-b border-border/60 bg-muted/15 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.id);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari invoice, email, WA, produk..."
              className="h-9 rounded-xl bg-background pl-9 text-xs sm:text-sm"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Invoice &amp; Tanggal</th>
                <th className="px-4 py-3">Produk &amp; Paket</th>
                <th className="px-4 py-3">Pembeli</th>
                <th className="px-4 py-3 text-right">Total QRIS</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {paginatedOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    Belum ada pesanan untuk filter ini.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => openOrder(order)}
                    className="cursor-pointer transition-colors hover:bg-muted/35"
                  >
                    <td className="px-5 py-3">
                      <p className="font-mono font-bold text-foreground">
                        {order.invoiceCode}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {order.createdAt}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">
                        {order.packageName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {order.productName} &bull; {order.quantity}x &bull;{" "}
                        {order.fulfillmentMode === "credential_pool"
                          ? "Stok Akun"
                          : "Invite Manual"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">
                        {order.customerEmail}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {order.customerWhatsapp ?? "WA tidak diisi"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <p className="font-bold text-foreground">
                        {formatRupiah(order.total)}
                      </p>
                      {order.voucherCode && (
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                          {order.voucherCode} (-{formatRupiah(order.discount)})
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusPill status={mapOrderStatusToLabel(order.status)} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          openOrder(order);
                        }}
                        className="rounded-lg text-xs"
                      >
                        <Eye className="size-3.5" />
                        <span>Proses</span>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-border/50 md:hidden">
          {paginatedOrders.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-muted-foreground">
              Belum ada pesanan untuk filter ini.
            </div>
          ) : (
            paginatedOrders.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => openOrder(order)}
                className="w-full cursor-pointer p-4 text-left transition-colors hover:bg-muted/35"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-foreground">
                    {order.invoiceCode}
                  </span>
                  <StatusPill status={mapOrderStatusToLabel(order.status)} />
                </div>
                <p className="mt-1.5 text-xs font-semibold text-foreground">
                  {order.packageName} ({order.quantity}x)
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {order.customerEmail}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-muted-foreground">
                    {order.createdAt}
                  </span>
                  <span className="font-bold text-foreground">
                    {formatRupiah(order.total)}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        <TablePagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredOrders.length}
          pageSize={pageSize}
          onPageSizeChange={(next) => {
            setPageSize(next);
            setCurrentPage(1);
          }}
          itemLabel="pesanan"
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Order Fulfillment Detail Modal */}
      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="font-mono text-base font-bold">
                    {selectedOrder.invoiceCode}
                  </DialogTitle>
                  <StatusPill
                    status={mapOrderStatusToLabel(selectedOrder.status)}
                  />
                </div>
                <DialogDescription className="text-xs">
                  Dibuat {selectedOrder.createdAt} &bull; Pembayaran{" "}
                  {selectedOrder.paymentMethod}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Order Summary Box */}
                <div className="space-y-2 rounded-xl border border-border/70 bg-muted/30 p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Produk</span>
                    <span className="text-right font-semibold text-foreground">
                      {selectedOrder.productName}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Paket</span>
                    <span className="text-right font-medium text-foreground">
                      {selectedOrder.packageName} ({selectedOrder.quantity}x)
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Mode Pemenuhan</span>
                    <Badge variant="outline" className="text-[10px]">
                      {selectedOrder.fulfillmentMode === "credential_pool"
                        ? "Stok Akun Otomatis"
                        : "Invite Manual ke Email"}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Email Pembeli</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy("email", selectedOrder.customerEmail)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 font-medium text-foreground hover:text-primary"
                    >
                      <span>{selectedOrder.customerEmail}</span>
                      {copiedId === "email" ? (
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">WhatsApp</span>
                    <span className="font-mono font-medium text-foreground">
                      {selectedOrder.customerWhatsapp ?? "Tidak diisi"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">
                      Riwayat Sukses Pembeli
                    </span>
                    <span className="font-semibold text-foreground">
                      {selectedOrder.customerSuccessfulOrders}x transaksi
                    </span>
                  </div>
                  {selectedOrder.voucherCode && (
                    <div className="flex justify-between gap-2 text-emerald-600 dark:text-emerald-400">
                      <span>Voucher ({selectedOrder.voucherCode})</span>
                      <span>-{formatRupiah(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-sm font-bold text-foreground">
                    <span>Total Bayar QRIS</span>
                    <span>{formatRupiah(selectedOrder.total)}</span>
                  </div>
                </div>

                {/* Allocated Digital Stocks (shown once completed / allocated) */}
                {selectedOrder.allocatedStocks.length > 0 && (
                  <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <KeyRound className="size-3.5" />
                        <span>
                          Kredensial Teralokasi (
                          {selectedOrder.allocatedStocks.length})
                        </span>
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {selectedOrder.allocatedStocks.map((stk) => (
                        <div
                          key={stk.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background px-2.5 py-1.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[11px] font-medium text-foreground">
                              {stk.credential}
                            </p>
                            {stk.notes && (
                              <p className="truncate text-[10px] text-muted-foreground">
                                {stk.notes}
                              </p>
                            )}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => handleCopy(stk.id, stk.credential)}
                            aria-label="Salin kredensial"
                          >
                            {copiedId === stk.id ? (
                              <Check className="size-3 text-emerald-500" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Notes */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="order-admin-notes"
                    className="block text-xs font-medium text-foreground"
                  >
                    Catatan Admin
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="order-admin-notes"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Misal: Mutasi QRIS masuk 14:22, invite terkirim..."
                      className="h-9 flex-1 rounded-lg text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={actionLoading}
                      onClick={() =>
                        runOrderAction(selectedOrder.id, "update_notes")
                      }
                      className="h-9 rounded-lg px-3 text-xs"
                    >
                      Simpan
                    </Button>
                  </div>
                </div>

                {actionError && (
                  <div className="space-y-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      <span>{actionError}</span>
                    </div>
                    {insufficientStockPrompt && (
                      <Button
                        type="button"
                        size="xs"
                        variant="destructive"
                        disabled={actionLoading}
                        onClick={() =>
                          runOrderAction(selectedOrder.id, "complete", true)
                        }
                        className="rounded-lg"
                      >
                        Selesaikan Tanpa Potong Stok
                      </Button>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-2 pt-1">
                  {selectedOrder.status !== "completed" && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          runOrderAction(selectedOrder.id, "complete")
                        }
                        className="h-10 flex-1 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        {actionLoading ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-4" />
                        )}
                        <span>
                          {selectedOrder.fulfillmentMode === "credential_pool"
                            ? "Verifikasi & Alokasikan Stok"
                            : "Verifikasi & Tandai Berhasil"}
                        </span>
                      </Button>

                      {selectedOrder.status === "pending" && (
                        <Button
                          type="button"
                          variant="outline"
                          disabled={actionLoading}
                          onClick={() =>
                            runOrderAction(selectedOrder.id, "set_processing")
                          }
                          className="h-10 rounded-xl px-3.5 text-xs"
                        >
                          Diproses
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Quick Copy Delivery Message & Send to Buyer WA */}
                  {selectedOrder.status === "completed" && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          handleCopy(
                            "delivery",
                            buildDeliveryText(selectedOrder)
                          )
                        }
                        className="h-9.5 flex-1 rounded-xl text-xs"
                      >
                        {copiedId === "delivery" ? (
                          <>
                            <Check className="size-3.5 text-emerald-500" />
                            <span>Pesan Pengiriman Disalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" />
                            <span>Salin Pesan Pengiriman</span>
                          </>
                        )}
                      </Button>

                      {selectedOrder.customerWhatsapp && (
                        <a
                          href={buildCustomerDeliveryWhatsAppUrl({
                            customerWhatsapp: selectedOrder.customerWhatsapp,
                            invoiceCode: selectedOrder.invoiceCode,
                            productName: selectedOrder.productName,
                            packageName: selectedOrder.packageName,
                            credentials: selectedOrder.allocatedStocks.map(
                              (s) => s.credential
                            ),
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            buttonVariants({ size: "sm" }),
                            "h-9.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700"
                          )}
                        >
                          <MessageCircle className="size-3.5" />
                          <span>Kirim ke WA Pembeli</span>
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {selectedOrder.status !== "cancelled" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={actionLoading}
                        onClick={() =>
                          runOrderAction(selectedOrder.id, "cancel")
                        }
                        className="h-8 rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <XCircle className="size-3.5" />
                        <span>Batalkan Pesanan</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={actionLoading}
                        onClick={() => handleDeleteOrder(selectedOrder.id)}
                        className="h-8 rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Hapus Permanen</span>
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(null)}
                      className="h-8 rounded-lg px-4 text-xs"
                    >
                      Tutup
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
