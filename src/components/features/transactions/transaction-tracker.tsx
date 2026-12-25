"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  ReceiptText,
  Search,
  XCircle,
} from "lucide-react";

import { SectionHeader } from "@/components/common/section-header";
import { StatusPill } from "@/components/common/status-pill";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatRupiah } from "@/lib/format";
import { buildAdminWhatsAppSupportUrl } from "@/lib/whatsapp";
import type { StoreSettingsPublic, TransactionRecord } from "@/types";

export function TransactionTracker({
  recentTransactions,
  settings,
}: {
  readonly recentTransactions: readonly TransactionRecord[];
  readonly settings: StoreSettingsPublic;
}) {
  const [invoiceQuery, setInvoiceQuery] = React.useState("");
  const [searchError, setSearchError] = React.useState("");
  const [searching, setSearching] = React.useState(false);
  const [selectedTx, setSelectedTx] = React.useState<TransactionRecord | null>(
    null
  );
  const [copied, setCopied] = React.useState(false);

  const openTransaction = (tx: TransactionRecord) => {
    setSelectedTx(tx);
    setCopied(false);
  };

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = invoiceQuery.trim().toUpperCase();
    if (!q) {
      setSearchError("Masukkan nomor invoice terlebih dahulu.");
      return;
    }

    setSearching(true);
    setSearchError("");
    try {
      const res = await fetch(
        `/api/orders/track?invoice=${encodeURIComponent(q)}`
      );
      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly transaction?: TransactionRecord;
        readonly error?: string;
      };

      if (!res.ok || !data.ok || !data.transaction) {
        setSearchError(
          data.error ??
            `Transaksi dengan invoice "${q}" tidak ditemukan. Periksa kembali nomor invoice Anda atau hubungi kami.`
        );
        return;
      }

      openTransaction(data.transaction);
    } catch {
      setSearchError("Gagal melacak transaksi. Coba lagi sebentar.");
    } finally {
      setSearching(false);
    }
  };

  const handleCopyInvoice = async (invoice: string) => {
    try {
      await navigator.clipboard.writeText(invoice);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const displayInvoice = (tx: TransactionRecord) =>
    tx.fullInvoice ?? tx.maskedInvoice;

  return (
    <div className="space-y-10">
      {/* Hero Invoice Search Card */}
      <section
        aria-labelledby="heading-lacak-pesanan"
        className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/85 px-5 py-10 shadow-sm backdrop-blur-sm sm:rounded-3xl sm:px-8 sm:py-14"
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-muted/65 via-card to-card" />

        <div className="relative z-10 mx-auto max-w-xl text-center">
          <h1
            id="heading-lacak-pesanan"
            className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl"
          >
            Lacak pesanan kamu
            <br />
            dengan nomor invoice!
          </h1>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Pesanan Kamu tidak terdaftar meskipun Kamu yakin telah memesan?
            Harap tunggu 1-5 menit setelah kirim bukti QRIS ke Admin. Jika masih
            belum berubah, Kamu bisa{" "}
            <a
              href={buildAdminWhatsAppSupportUrl(
                "Halo Admin subapps, saya ingin menanyakan status pesanan saya.",
                settings.adminWhatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-sky-600 underline underline-offset-4 hover:text-sky-500 dark:text-sky-400"
            >
              Hubungi Kami.
            </a>
          </p>

          <form onSubmit={handleSearch} className="mt-7 text-left">
            <label
              htmlFor="invoice-search-input"
              className="mb-2 block text-xs font-medium text-foreground"
            >
              Nomor Invoice Kamu
            </label>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Input
                id="invoice-search-input"
                type="text"
                value={invoiceQuery}
                onChange={(e) => {
                  setInvoiceQuery(e.target.value);
                  if (searchError) setSearchError("");
                }}
                placeholder="INV20261225XXXX"
                className="h-11 flex-1 rounded-xl bg-background px-4 text-sm uppercase"
              />
              <Button
                type="submit"
                disabled={searching}
                className="h-11 shrink-0 rounded-xl px-6 text-sm font-semibold"
              >
                {searching ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Search className="size-4" />
                )}
                <span>Cari Transaksi</span>
              </Button>
            </div>

            {searchError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{searchError}</span>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* 10 Transaksi Terakhir (Live Turso) */}
      <section aria-labelledby="heading-10-transaksi">
        <SectionHeader
          id="heading-10-transaksi"
          title="10 Transaksi Terakhir"
          description="Ini adalah 10 transaksi terakhir secara real-time di subapps. Nomor invoice dan kontak disamarkan demi privasi."
        />

        {/* Desktop & Tablet Table */}
        <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card/85 shadow-xs backdrop-blur-sm md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3.5">Tanggal</th>
                  <th className="px-4 py-3.5">Nomor Invoice</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Produk</th>
                  <th className="px-4 py-3.5 text-right">Harga</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {recentTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-muted-foreground"
                    >
                      Belum ada transaksi tercatat.
                    </td>
                  </tr>
                ) : (
                  recentTransactions.map((tx) => (
                    <tr
                      key={tx.id}
                      onClick={() => openTransaction(tx)}
                      className="cursor-pointer transition-colors hover:bg-muted/40"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 text-muted-foreground">
                        {tx.date}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-foreground">
                        {tx.maskedInvoice}
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground">
                        {tx.category}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-foreground/90">
                        {tx.product}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-foreground">
                        {formatRupiah(tx.price)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <StatusPill status={tx.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card List */}
        <div className="space-y-2.5 md:hidden">
          {recentTransactions.map((tx) => (
            <button
              key={tx.id}
              type="button"
              onClick={() => openTransaction(tx)}
              className="w-full cursor-pointer rounded-2xl border border-border/70 bg-card/85 p-3.5 text-left shadow-xs backdrop-blur-sm transition-colors hover:bg-muted/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-foreground">
                  {tx.maskedInvoice}
                </span>
                <StatusPill status={tx.status} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-foreground">
                {tx.product}
              </p>
              <p className="text-[11px] text-muted-foreground">{tx.category}</p>
              <div className="mt-2.5 flex items-center justify-between border-t border-border/50 pt-2 text-[11px]">
                <span className="text-muted-foreground">{tx.date}</span>
                <span className="font-bold text-foreground">
                  {formatRupiah(tx.price)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Transaction Detail Dialog */}
      <Dialog
        open={selectedTx !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedTx(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          {selectedTx && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ReceiptText className="size-4" />
                  </div>
                  <div>
                    <DialogTitle className="text-base">
                      Detail Transaksi
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      {selectedTx.date}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2.5">
                  <div>
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Nomor Invoice
                    </span>
                    <span className="font-mono text-sm font-bold text-foreground">
                      {displayInvoice(selectedTx)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill status={selectedTx.status} />
                    {selectedTx.fullInvoice && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() =>
                          handleCopyInvoice(selectedTx.fullInvoice!)
                        }
                        aria-label="Salin nomor invoice"
                      >
                        {copied ? (
                          <Check className="size-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Produk</span>
                    <span className="text-right font-medium text-foreground">
                      {selectedTx.packageName ?? selectedTx.product}
                      {selectedTx.quantity && selectedTx.quantity > 1
                        ? ` (${selectedTx.quantity}x)`
                        : ""}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Kategori</span>
                    <span className="font-medium text-foreground">
                      {selectedTx.category}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">No. Ponsel</span>
                    <span className="font-mono font-medium text-foreground">
                      {selectedTx.phoneMasked}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Pembayaran</span>
                    <span className="font-medium text-foreground">
                      {selectedTx.paymentMethod}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm font-bold text-foreground">
                    <span>Total Harga</span>
                    <span>{formatRupiah(selectedTx.price)}</span>
                  </div>
                </div>

                {/* Accurate 3-Step Status Progress */}
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3">
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Status Pengiriman
                  </p>
                  {selectedTx.status === "Dibatalkan" ? (
                    <div className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                      <XCircle className="size-4" />
                      <span>Pesanan ini telah dibatalkan.</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="flex flex-col items-center gap-1">
                        <CheckCircle2 className="size-4 text-emerald-500" />
                        <span className="font-medium text-foreground">
                          Pesanan Dibuat
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        {selectedTx.status === "Berhasil" ||
                        selectedTx.status === "Diproses" ? (
                          <CheckCircle2 className="size-4 text-emerald-500" />
                        ) : (
                          <Clock className="size-4 text-amber-500" />
                        )}
                        <span className="font-medium text-foreground">
                          Pembayaran Diterima
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        {selectedTx.status === "Berhasil" ? (
                          <CheckCircle2 className="size-4 text-emerald-500" />
                        ) : (
                          <Clock className="size-4 text-amber-500" />
                        )}
                        <span className="font-medium text-foreground">
                          Akun Dikirim
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
