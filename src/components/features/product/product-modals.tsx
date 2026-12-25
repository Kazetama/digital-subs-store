"use client";

import * as React from "react";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  QrCode,
} from "lucide-react";

import { RatingStars } from "@/components/common/rating-stars";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { formatIndonesianPhone } from "@/lib/validators";
import { buildAdminWhatsAppOrderMessage } from "@/lib/whatsapp";
import type {
  OrderPricing,
  PaymentMethod,
  ProductPackage,
  PromoVoucher,
  StoreProduct,
  StoreSettingsPublic,
} from "@/types";

export interface CreatedOrderResult {
  readonly invoiceCode: string;
  readonly pricing: OrderPricing;
  readonly whatsappUrl: string;
  readonly qrisImageUrl: string;
  readonly adminWhatsappDisplay: string;
  readonly adminWhatsappNumber: string;
}

interface ProductModalsProps {
  readonly product: StoreProduct;
  readonly settings: StoreSettingsPublic;
  readonly availableVouchers: readonly PromoVoucher[];
  readonly showDescriptionModal: boolean;
  readonly onOpenDescriptionChange: (open: boolean) => void;
  readonly showReviewsModal: boolean;
  readonly onOpenReviewsChange: (open: boolean) => void;
  readonly showVoucherModal: boolean;
  readonly onOpenVoucherChange: (open: boolean) => void;
  readonly onApplyVoucher: (code: string) => void;
  readonly createdOrder: CreatedOrderResult | null;
  readonly onCloseOrder: () => void;
  readonly selectedPackage: ProductPackage | null;
  readonly quantity: number;
  readonly email: string;
  readonly whatsapp: string;
  readonly appliedVoucher: PromoVoucher | null;
  readonly selectedPayment: PaymentMethod;
}

export function ProductModals({
  product,
  settings,
  availableVouchers,
  showDescriptionModal,
  onOpenDescriptionChange,
  showReviewsModal,
  onOpenReviewsChange,
  showVoucherModal,
  onOpenVoucherChange,
  onApplyVoucher,
  createdOrder,
  onCloseOrder,
  selectedPackage,
  quantity,
  email,
  whatsapp,
  appliedVoucher,
  selectedPayment,
}: ProductModalsProps) {
  const [copiedTarget, setCopiedTarget] = React.useState<
    "invoice" | "message" | null
  >(null);

  const formattedWhatsapp = whatsapp ? formatIndonesianPhone(whatsapp) : "";

  const handleCopyText = async (
    target: "invoice" | "message",
    text: string
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const qrisImg = createdOrder?.qrisImageUrl || settings.qrisImageUrl;

  return (
    <>
      {/* Modal: Full Description */}
      <Dialog
        open={showDescriptionModal}
        onOpenChange={onOpenDescriptionChange}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{product.name}</DialogTitle>
            <DialogDescription>{product.categoryLabel}</DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {product.fullDescription}
          </p>
        </DialogContent>
      </Dialog>

      {/* Modal: All Reviews */}
      <Dialog open={showReviewsModal} onOpenChange={onOpenReviewsChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Semua Ulasan ({product.reviews.length})</DialogTitle>
            <DialogDescription>
              Rating rata-rata {product.rating} / 5.0 untuk {product.name}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {product.reviews.map((review) => (
              <div
                key={review.id}
                className="space-y-1 rounded-xl border border-border/60 p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    {review.author}
                  </span>
                  <span className="text-muted-foreground">{review.date}</span>
                </div>
                <RatingStars rating={review.rating} />
                <p className="text-xs text-muted-foreground">
                  {review.comment}
                </p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Promo Vouchers (Live from Turso) */}
      <Dialog open={showVoucherModal} onOpenChange={onOpenVoucherChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Voucher Promo Tersedia</DialogTitle>
            <DialogDescription>
              Pilih salah satu voucher di bawah untuk langsung diterapkan.
            </DialogDescription>
          </DialogHeader>
          {availableVouchers.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Saat ini belum ada voucher promo aktif.
            </p>
          ) : (
            <div className="space-y-2.5">
              {availableVouchers.map((voucher) => (
                <div
                  key={voucher.code}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-bold text-foreground">
                        {voucher.code} &bull;{" "}
                        <span className="text-primary">{voucher.label}</span>
                      </p>
                      {voucher.minCustomerOrders &&
                        voucher.minCustomerOrders > 0 && (
                          <Badge className="gap-1 bg-amber-500/15 text-[10px] text-amber-700 dark:text-amber-300">
                            <Award className="size-3" />
                            <span>
                              Pelanggan Setia (&ge;{voucher.minCustomerOrders}x)
                            </span>
                          </Badge>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {voucher.description}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      onApplyVoucher(voucher.code);
                      onOpenVoucherChange(false);
                    }}
                    className="shrink-0 rounded-full"
                  >
                    Pakai
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal: Order Confirmation (Live Saved to Turso + Real QRIS → WA Admin) */}
      <Dialog
        open={createdOrder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCopiedTarget(null);
            onCloseOrder();
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-5" />
              <DialogTitle>Pesanan Tercatat &amp; Siap Dibayar</DialogTitle>
            </div>
            <DialogDescription>
              Bayar via QRIS sesuai nominal, lalu kirim pesanan &amp; bukti
              pembayaran ke WhatsApp Admin.
            </DialogDescription>
          </DialogHeader>

          {createdOrder && selectedPackage && (
            <div className="space-y-4">
              {/* Invoice Row */}
              <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3.5 py-2.5">
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Nomor Invoice
                  </span>
                  <span className="font-mono text-sm font-bold text-foreground">
                    {createdOrder.invoiceCode}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    handleCopyText("invoice", createdOrder.invoiceCode)
                  }
                  aria-label="Salin nomor invoice"
                >
                  {copiedTarget === "invoice" ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>

              {/* QRIS Payment Image / Fallback */}
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-border/80 bg-muted/25 p-4 text-center">
                {qrisImg ? (
                  <div className="overflow-hidden rounded-2xl border border-border/70 bg-white p-2 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrisImg}
                      alt={`QRIS ${settings.storeName}`}
                      className="size-48 object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex size-36 flex-col items-center justify-center gap-2 rounded-2xl border border-border/70 bg-background shadow-xs">
                    <QrCode className="size-16 text-foreground/80" />
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      QRIS {settings.storeName}
                    </span>
                  </div>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                  Total Transfer QRIS
                </p>
                <p className="text-lg font-extrabold tracking-tight text-foreground">
                  {formatRupiah(createdOrder.pricing.total)}
                </p>
                <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                  Scan QRIS menggunakan semua E-Wallet atau Mobile Banking, lalu
                  simpan screenshot bukti pembayarannya.
                </p>
              </div>

              {/* Order Summary */}
              <div className="space-y-2 rounded-xl border border-border/60 bg-muted/35 p-3.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Produk</span>
                  <span className="text-right font-medium text-foreground">
                    {product.name}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Paket</span>
                  <span className="text-right font-medium text-foreground">
                    {selectedPackage.name} ({quantity}x)
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Email</span>
                  <span className="text-right font-medium text-foreground">
                    {email.trim()}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">No. WhatsApp</span>
                  <span className="text-right font-medium text-foreground">
                    {formattedWhatsapp || "Tidak diisi (opsional)"}
                  </span>
                </div>
                {appliedVoucher && createdOrder.pricing.discount > 0 && (
                  <div className="flex justify-between gap-2 text-emerald-600 dark:text-emerald-400">
                    <span>Voucher ({appliedVoucher.code})</span>
                    <span className="font-medium">
                      -{formatRupiah(createdOrder.pricing.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Pembayaran</span>
                  <span className="text-right font-medium text-foreground">
                    QRIS (Konfirmasi WA Admin)
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm font-bold text-foreground">
                  <span>Total Bayar</span>
                  <span>{formatRupiah(createdOrder.pricing.total)}</span>
                </div>
              </div>

              {/* Primary CTA: Send to Admin WhatsApp */}
              <div className="space-y-2">
                <a
                  href={createdOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 w-full rounded-full bg-emerald-600 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                  )}
                >
                  <MessageCircle className="size-4" />
                  <span>Kirim Pesanan ke WhatsApp Admin</span>
                  <ExternalLink className="size-3.5" />
                </a>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      handleCopyText(
                        "message",
                        buildAdminWhatsAppOrderMessage({
                          invoiceCode: createdOrder.invoiceCode,
                          productName: product.name,
                          selectedPackage,
                          quantity,
                          email,
                          whatsapp,
                          voucher: appliedVoucher,
                          paymentMethodName: selectedPayment.name,
                          pricing: createdOrder.pricing,
                          adminWhatsappNumber: createdOrder.adminWhatsappNumber,
                        })
                      )
                    }
                    className="h-9.5 flex-1 rounded-full text-xs"
                  >
                    {copiedTarget === "message" ? (
                      <>
                        <Check className="size-3.5 text-emerald-500" />
                        <span>Pesan Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        <span>Salin Format Pesan</span>
                      </>
                    )}
                  </Button>
                  <Link
                    href="/cek-transaksi"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "h-9.5 rounded-full px-3.5 text-xs"
                    )}
                  >
                    Lacak Status
                  </Link>
                </div>

                <p className="text-center text-[11px] text-muted-foreground">
                  WhatsApp Admin:{" "}
                  <span className="font-mono font-medium text-foreground">
                    {createdOrder.adminWhatsappDisplay}
                  </span>
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
