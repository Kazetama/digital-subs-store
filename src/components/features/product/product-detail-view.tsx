"use client";

import * as React from "react";
import {
  CheckCircle2,
  ChevronRight,
  Gift,
  ImageIcon,
  Layers,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  TicketPercent,
  Wallet,
} from "lucide-react";

import { ProductHeroHeader } from "@/components/features/product/product-hero-header";
import {
  ProductModals,
  type CreatedOrderResult,
} from "@/components/features/product/product-modals";
import { ProductSidebar } from "@/components/features/product/product-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { QRIS_PAYMENT_METHOD } from "@/data/payment";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  calculateOrderPricing,
  isValidEmail,
  isValidIndonesianPhone,
  sanitizePhoneInput,
} from "@/lib/validators";
import type {
  ProductPackage,
  PromoVoucher,
  StoreProduct,
  StoreSettingsPublic,
} from "@/types";

function StepBadge({ step }: { readonly step: number }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">
      {step}
    </span>
  );
}

export function ProductDetailView({
  product,
  settings,
  availableVouchers,
}: {
  readonly product: StoreProduct;
  readonly settings: StoreSettingsPublic;
  readonly availableVouchers: readonly PromoVoucher[];
}) {
  const packageGroups = React.useMemo(
    () => Array.from(new Set(product.packages.map((p) => p.group))),
    [product.packages]
  );

  const [selectedGroup, setSelectedGroup] = React.useState<string>("Semua");
  const [selectedPackage, setSelectedPackage] =
    React.useState<ProductPackage | null>(null);
  const [quantity, setQuantity] = React.useState(1);
  const [email, setEmail] = React.useState("");
  const [whatsapp, setWhatsapp] = React.useState("");
  const [voucherInput, setVoucherInput] = React.useState("");
  const [appliedVoucher, setAppliedVoucher] =
    React.useState<PromoVoucher | null>(null);
  const [voucherError, setVoucherError] = React.useState("");
  const [validatingVoucher, setValidatingVoucher] = React.useState(false);

  const [showDescriptionModal, setShowDescriptionModal] = React.useState(false);
  const [showReviewsModal, setShowReviewsModal] = React.useState(false);
  const [showVoucherModal, setShowVoucherModal] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [createdOrder, setCreatedOrder] =
    React.useState<CreatedOrderResult | null>(null);

  const selectedPayment = QRIS_PAYMENT_METHOD;

  const visiblePackages = React.useMemo(() => {
    if (selectedGroup === "Semua") return product.packages;
    return product.packages.filter((p) => p.group === selectedGroup);
  }, [product.packages, selectedGroup]);

  const groupedToRender = React.useMemo(() => {
    const groups = selectedGroup === "Semua" ? packageGroups : [selectedGroup];
    return groups.map((group) => ({
      group,
      items: visiblePackages.filter((item) => item.group === group),
    }));
  }, [packageGroups, selectedGroup, visiblePackages]);

  const pricing = React.useMemo(
    () =>
      calculateOrderPricing({
        unitPrice: selectedPackage?.price ?? 0,
        quantity,
        voucher: appliedVoucher,
        paymentFee: selectedPackage ? selectedPayment.fee : 0,
      }),
    [selectedPackage, quantity, appliedVoucher, selectedPayment]
  );

  const handleSelectPackage = (pkg: ProductPackage) => {
    if (pkg.stock <= 0) return;
    setSelectedPackage(pkg);
    setQuantity((prev) => Math.min(Math.max(1, prev), pkg.stock));
    setFormError("");
  };

  const handleApplyVoucher = async (codeToApply?: string) => {
    const raw = (codeToApply ?? voucherInput).trim().toUpperCase();
    if (!raw) {
      setVoucherError("Masukkan kode voucher terlebih dahulu.");
      return;
    }

    setValidatingVoucher(true);
    setVoucherError("");

    try {
      const res = await fetch("/api/vouchers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: raw,
          subtotal: (selectedPackage?.price ?? 0) * quantity,
          email: email.trim(),
        }),
      });

      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly voucher?: PromoVoucher;
        readonly error?: string;
      };

      if (!res.ok || !data.ok || !data.voucher) {
        setVoucherError(
          data.error ?? "Kode voucher tidak ditemukan atau tidak memenuhi syarat."
        );
        setAppliedVoucher(null);
        return;
      }

      setVoucherInput(data.voucher.code);
      setAppliedVoucher(data.voucher);
      setVoucherError("");
    } catch {
      setVoucherError("Gagal memeriksa voucher. Coba lagi.");
    } finally {
      setValidatingVoucher(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!selectedPackage) {
      setFormError("Silakan pilih paket layanan terlebih dahulu.");
      return;
    }
    if (!isValidEmail(email)) {
      setFormError("Masukkan alamat email aktif yang valid (wajib diisi).");
      return;
    }
    if (whatsapp.trim().length > 0 && !isValidIndonesianPhone(whatsapp)) {
      setFormError(
        "Format nomor WhatsApp tidak valid. Kosongkan jika tidak ingin mengisi."
      );
      return;
    }

    setFormError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug ?? product.id,
          packageId: selectedPackage.id,
          quantity,
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          voucherCode: appliedVoucher?.code ?? "",
        }),
      });

      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly order?: CreatedOrderResult;
        readonly error?: string;
      };

      if (!res.ok || !data.ok || !data.order) {
        setFormError(data.error ?? "Gagal membuat pesanan. Coba lagi.");
        return;
      }

      setCreatedOrder(data.order);
    } catch {
      setFormError("Gagal terhubung ke server. Periksa koneksi internet kamu.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 flex-1">
      <ProductHeroHeader product={product} settings={settings} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <ProductSidebar
            product={product}
            settings={settings}
            onOpenDescription={() => setShowDescriptionModal(true)}
            onOpenReviews={() => setShowReviewsModal(true)}
          />

          {/* RIGHT MAIN ORDER FORM */}
          <div className="space-y-4 lg:col-span-8">
            {/* Step 1: Pilih Paket Layanan */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={1} />
                  <span>Pilih Paket Layanan</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Layers className="size-3.5" />
                    <span>Varian</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Tersedia {packageGroups.length} Varian
                  </span>
                </div>

                {/* Group Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedGroup("Semua")}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                      selectedGroup === "Semua"
                        ? "border-foreground bg-foreground text-background"
                        : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span>Semua</span>
                    <span className="rounded-full bg-background/20 px-1.5 py-0.5 text-[10px]">
                      {product.packages.length}
                    </span>
                  </button>
                  {packageGroups.map((group) => {
                    const count = product.packages.filter(
                      (p) => p.group === group
                    ).length;
                    const active = selectedGroup === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => setSelectedGroup(group)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all",
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <span>{group}</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-foreground">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Package Variant Lists */}
                {product.packages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
                    Belum ada paket aktif untuk produk ini.
                  </div>
                ) : (
                  <div className="space-y-5 pt-1">
                    {groupedToRender.map(({ group, items }) => (
                      <div key={group} className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                          <span>{group}</span>
                          <span className="font-normal text-muted-foreground">
                            {items.length} Pilihan
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {items.map((pkg) => {
                            const isOutOfStock = pkg.stock <= 0;
                            const isSelected = selectedPackage?.id === pkg.id;

                            return (
                              <button
                                key={pkg.id}
                                type="button"
                                disabled={isOutOfStock}
                                onClick={() => handleSelectPackage(pkg)}
                                className={cn(
                                  "relative flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all",
                                  isOutOfStock
                                    ? "cursor-not-allowed border-border/50 bg-muted/35 opacity-60"
                                    : "cursor-pointer hover:border-border hover:bg-muted/30",
                                  isSelected &&
                                    "border-primary bg-primary/[0.04] ring-2 ring-primary/20"
                                )}
                              >
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <span
                                    className={cn(
                                      "inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold",
                                      isOutOfStock
                                        ? "bg-muted text-muted-foreground"
                                        : "bg-foreground text-background"
                                    )}
                                  >
                                    {isOutOfStock
                                      ? "Sold Out"
                                      : `Stok ${pkg.stock}`}
                                  </span>

                                  <p className="truncate text-xs font-medium text-foreground">
                                    {pkg.name}
                                  </p>

                                  <div className="space-y-0.5">
                                    <p className="text-sm font-bold text-foreground">
                                      {formatRupiah(pkg.price)}
                                    </p>
                                    {pkg.normalPrice > pkg.price && (
                                      <p className="text-[11px] text-muted-foreground line-through">
                                        Normal {formatRupiah(pkg.normalPrice)}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/50 bg-muted">
                                  {product.thumbnailUrl ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={product.thumbnailUrl}
                                      alt=""
                                      className="size-full object-cover"
                                    />
                                  ) : (
                                    <ImageIcon className="pointer-events-none size-3.5 text-muted-foreground/45" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Jumlah Pembelian */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={2} />
                  <span>Jumlah Pembelian</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Jumlah
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="size-10 rounded-lg"
                  >
                    <Minus className="size-4" />
                  </Button>
                  <div className="flex h-10 flex-1 items-center justify-center rounded-lg border border-input bg-background px-3 text-sm font-medium text-foreground">
                    {quantity}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={
                      !selectedPackage || quantity >= selectedPackage.stock
                    }
                    onClick={() =>
                      setQuantity((q) =>
                        selectedPackage
                          ? Math.min(selectedPackage.stock, q + 1)
                          : q + 1
                      )
                    }
                    aria-label="Tambah jumlah"
                    className="size-10 rounded-lg"
                  >
                    <Plus className="size-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Masukkan Email (Wajib) */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-2 text-base font-bold">
                  <span className="flex items-center gap-2.5">
                    <StepBadge step={3} />
                    <span>Masukkan Email</span>
                  </span>
                  <Badge
                    variant="secondary"
                    className="rounded-full px-2.5 text-[10px] font-semibold"
                  >
                    Wajib
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Input
                  type="email"
                  required
                  aria-required="true"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError("");
                  }}
                  placeholder="you@example.com"
                  className="h-10 rounded-lg"
                />
                <p className="text-[11px] text-muted-foreground">
                  Wajib diisi untuk pengiriman detail akun langganan &amp;
                  pencatatan riwayat transaksi kamu.
                </p>
              </CardContent>
            </Card>

            {/* Step 4: Nomor WhatsApp (Opsional) */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-2 text-base font-bold">
                  <span className="flex items-center gap-2.5">
                    <StepBadge step={4} />
                    <span>Nomor WhatsApp</span>
                  </span>
                  <Badge
                    variant="outline"
                    className="rounded-full px-2.5 text-[10px] font-medium text-muted-foreground"
                  >
                    Opsional
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-input bg-muted/40 px-3 text-xs font-medium text-foreground">
                    <span>🇮🇩</span>
                    <span>+62</span>
                  </div>
                  <Input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => {
                      setWhatsapp(sanitizePhoneInput(e.target.value));
                      setFormError("");
                    }}
                    placeholder="81234567890 (opsional)"
                    className="h-10 flex-1 rounded-lg"
                  />
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                  <Gift className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span>
                    Tidak wajib diisi. Cantumkan nomor HP / WhatsApp jika ingin
                    mendapat info promo, penawaran khusus, dan diskon pelanggan
                    setia (&ge;{settings.loyaltyMinOrders}x transaksi).
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Step 5: Voucher */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={5} />
                  <span>Voucher</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Masukkan kode voucher jika ada"
                    className="h-10 flex-1 rounded-lg uppercase"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={validatingVoucher}
                    onClick={() => handleApplyVoucher()}
                    className="h-10 rounded-lg px-4"
                  >
                    {validatingVoucher ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      "Terapkan"
                    )}
                  </Button>
                </div>

                {voucherError && (
                  <p className="text-xs text-destructive">{voucherError}</p>
                )}

                {appliedVoucher && (
                  <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                    <span>
                      Voucher <strong>{appliedVoucher.code}</strong> diterapkan
                      ({appliedVoucher.label})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedVoucher(null);
                        setVoucherInput("");
                      }}
                      className="cursor-pointer font-medium underline"
                    >
                      Hapus
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowVoucherModal(true)}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-border/60 bg-muted/35 p-3 text-left transition-colors hover:bg-muted/60"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-lg bg-background text-muted-foreground">
                      <TicketPercent className="size-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Voucher Promo ({availableVouchers.length})
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Klik untuk lihat voucher promo yang sedang aktif
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    Lihat
                    <ChevronRight className="size-3.5" />
                  </span>
                </button>
              </CardContent>
            </Card>

            {/* Step 6: Metode Pembayaran (Khusus QRIS → WhatsApp Admin) */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={6} />
                  <span>Metode Pembayaran</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedPackage ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Wallet className="size-5" />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-foreground">
                      Menunggu Pilihan Produk
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                      Silakan pilih paket layanan di atas untuk melihat rincian
                      pembayaran QRIS.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Single QRIS Payment Card */}
                    <div className="flex flex-col gap-3 rounded-xl border border-primary bg-primary/[0.04] p-3.5 ring-2 ring-primary/20 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <QrCode className="size-5" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-xs font-semibold text-foreground sm:text-sm">
                              {selectedPayment.name}
                            </p>
                            {selectedPayment.badge && (
                              <Badge
                                variant="secondary"
                                className="h-4.5 px-1.5 text-[10px]"
                              >
                                {selectedPayment.badge}
                              </Badge>
                            )}
                          </div>
                          {selectedPayment.description && (
                            <p className="text-[11px] leading-relaxed text-muted-foreground">
                              {selectedPayment.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border/50 pt-2 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="size-3.5" />
                          <span>Aktif</span>
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          {formatRupiah(pricing.total)}
                        </span>
                      </div>
                    </div>

                    {/* WhatsApp Admin Info */}
                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-2.5 text-xs text-muted-foreground">
                      <MessageCircle className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <p className="leading-relaxed">
                        Pesanan otomatis tersimpan dengan nomor invoice, lalu
                        tampil kode QRIS &amp; tombol langsung ke WhatsApp Admin
                        (
                        <span className="font-mono font-medium text-foreground">
                          {settings.adminWhatsappDisplay}
                        </span>
                        ).
                      </p>
                    </div>

                    <Separator />

                    {/* Summary & Order CTA */}
                    <div className="space-y-3">
                      <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between text-muted-foreground">
                          <span>
                            {selectedPackage.name} ({quantity}x)
                          </span>
                          <span>{formatRupiah(pricing.subtotal)}</span>
                        </div>
                        {pricing.discount > 0 && (
                          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                            <span>Diskon Voucher</span>
                            <span>-{formatRupiah(pricing.discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-muted-foreground">
                          <span>Biaya Admin QRIS</span>
                          <span>Gratis ({formatRupiah(pricing.paymentFee)})</span>
                        </div>
                        <div className="flex justify-between pt-1.5 text-sm font-bold text-foreground">
                          <span>Total Pembayaran</span>
                          <span>{formatRupiah(pricing.total)}</span>
                        </div>
                      </div>

                      {formError && (
                        <p className="text-xs font-medium text-destructive">
                          {formError}
                        </p>
                      )}

                      <Button
                        type="button"
                        disabled={submitting}
                        onClick={handleSubmitOrder}
                        className="h-11 w-full rounded-full text-sm font-semibold shadow-sm"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Membuat Pesanan...</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="size-4" />
                            <span>Pesan Sekarang</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ProductModals
        product={product}
        settings={settings}
        availableVouchers={availableVouchers}
        showDescriptionModal={showDescriptionModal}
        onOpenDescriptionChange={setShowDescriptionModal}
        showReviewsModal={showReviewsModal}
        onOpenReviewsChange={setShowReviewsModal}
        showVoucherModal={showVoucherModal}
        onOpenVoucherChange={setShowVoucherModal}
        onApplyVoucher={handleApplyVoucher}
        createdOrder={createdOrder}
        onCloseOrder={() => setCreatedOrder(null)}
        selectedPackage={selectedPackage}
        quantity={quantity}
        email={email}
        whatsapp={whatsapp}
        appliedVoucher={appliedVoucher}
        selectedPayment={selectedPayment}
      />
    </div>
  );
}
