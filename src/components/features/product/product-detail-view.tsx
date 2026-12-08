"use client";

import * as React from "react";
import {
  ChevronRight,
  CreditCard,
  ImageIcon,
  Layers,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  TicketPercent,
  Wallet,
} from "lucide-react";

import { ProductHeroHeader } from "@/components/features/product/product-hero-header";
import { ProductModals } from "@/components/features/product/product-modals";
import { ProductSidebar } from "@/components/features/product/product-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { findVoucherByCode, PAYMENT_METHODS } from "@/data/payment";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  calculateOrderPricing,
  generateInvoiceCode,
  isValidEmail,
  isValidIndonesianPhone,
  sanitizePhoneInput,
} from "@/lib/validators";
import type {
  PaymentMethod,
  ProductPackage,
  PromoVoucher,
  StoreProduct,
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
}: {
  readonly product: StoreProduct;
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
  const [selectedPayment, setSelectedPayment] =
    React.useState<PaymentMethod | null>(PAYMENT_METHODS[0] ?? null);

  const [showDescriptionModal, setShowDescriptionModal] = React.useState(false);
  const [showReviewsModal, setShowReviewsModal] = React.useState(false);
  const [showVoucherModal, setShowVoucherModal] = React.useState(false);
  const [formError, setFormError] = React.useState("");
  const [invoiceCode, setInvoiceCode] = React.useState<string | null>(null);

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

  const handleSelectPackage = (pkg: ProductPackage) => {
    if (pkg.stock <= 0) return;
    setSelectedPackage(pkg);
    setQuantity((prev) => Math.min(Math.max(1, prev), pkg.stock));
    setFormError("");
  };

  const handleApplyVoucher = (codeToApply?: string) => {
    const raw = (codeToApply ?? voucherInput).trim();
    if (!raw) {
      setVoucherError("Masukkan kode voucher terlebih dahulu.");
      return;
    }
    const found = findVoucherByCode(raw);
    if (!found) {
      setVoucherError("Kode voucher tidak ditemukan atau sudah kedaluwarsa.");
      setAppliedVoucher(null);
      return;
    }
    setVoucherInput(found.code);
    setAppliedVoucher(found);
    setVoucherError("");
  };

  const pricing = React.useMemo(
    () =>
      calculateOrderPricing({
        unitPrice: selectedPackage?.price ?? 0,
        quantity,
        voucher: appliedVoucher,
        paymentFee: selectedPackage && selectedPayment ? selectedPayment.fee : 0,
      }),
    [selectedPackage, quantity, appliedVoucher, selectedPayment]
  );

  const handleSubmitOrder = () => {
    if (!selectedPackage) {
      setFormError("Silakan pilih paket layanan terlebih dahulu.");
      return;
    }
    if (!isValidEmail(email)) {
      setFormError("Masukkan alamat email aktif yang valid.");
      return;
    }
    if (!isValidIndonesianPhone(whatsapp)) {
      setFormError("Masukkan nomor WhatsApp aktif yang valid.");
      return;
    }
    if (!selectedPayment) {
      setFormError("Pilih metode pembayaran terlebih dahulu.");
      return;
    }
    setFormError("");
    setInvoiceCode(generateInvoiceCode());
  };

  return (
    <div className="relative z-10 flex-1">
      <ProductHeroHeader product={product} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <ProductSidebar
            product={product}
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
                    <span>Kategori</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Tersedia {packageGroups.length} Kategori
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
                                  <p className="text-[11px] text-muted-foreground line-through">
                                    Normal {formatRupiah(pkg.normalPrice)}
                                  </p>
                                </div>
                              </div>

                              {/* Small Skeleton Thumbnail */}
                              <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/50">
                                <Skeleton className="size-full rounded-none" />
                                <ImageIcon className="pointer-events-none absolute size-3.5 text-muted-foreground/45" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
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
                <label className="text-xs font-medium text-muted-foreground">
                  Jumlah
                </label>
                <div className="flex items-center gap-2">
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
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Masukkan Email */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={3} />
                  <span>Masukkan Email</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFormError("");
                  }}
                  placeholder="you@example.com"
                  className="h-10 rounded-lg"
                />
              </CardContent>
            </Card>

            {/* Step 4: Masukkan No. WhatsApp */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={4} />
                  <span>Masukkan No. WhatsApp</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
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
                    placeholder="Masukkan nomor WhatsApp"
                    className="h-10 flex-1 rounded-lg"
                  />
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
                    onClick={() => handleApplyVoucher()}
                    className="h-10 rounded-lg px-4"
                  >
                    Terapkan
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
                        Voucher Promo
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {selectedPackage
                          ? "Klik untuk lihat voucher promo yang tersedia"
                          : "Pilih paket layanan terlebih dahulu untuk melihat promo"}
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

            {/* Step 6: Pilih Metode Pembayaran */}
            <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2.5 text-base font-bold">
                  <StepBadge step={6} />
                  <span>Pilih Metode Pembayaran</span>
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
                      Silakan tentukan nominal layanan di atas agar opsi
                      pembayaran bisa disesuaikan.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {PAYMENT_METHODS.map((method) => {
                        const active = selectedPayment?.id === method.id;
                        const methodPricing = calculateOrderPricing({
                          unitPrice: selectedPackage.price,
                          quantity,
                          voucher: appliedVoucher,
                          paymentFee: method.fee,
                        });
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setSelectedPayment(method)}
                            className={cn(
                              "flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all",
                              active
                                ? "border-primary bg-primary/[0.04] ring-2 ring-primary/20"
                                : "border-border/70 hover:bg-muted/40"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                                {method.group === "QRIS" ? (
                                  <QrCode className="size-4" />
                                ) : method.group === "E-Wallet" ? (
                                  <Wallet className="size-4" />
                                ) : (
                                  <CreditCard className="size-4" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="truncate text-xs font-semibold text-foreground">
                                    {method.name}
                                  </p>
                                  {method.badge && (
                                    <Badge
                                      variant="secondary"
                                      className="h-4 px-1.5 text-[10px]"
                                    >
                                      {method.badge}
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-[11px] text-muted-foreground">
                                  {method.fee === 0
                                    ? "Bebas biaya admin"
                                    : `Admin ${formatRupiah(method.fee)}`}
                                </p>
                              </div>
                            </div>

                            <span className="shrink-0 text-xs font-bold text-foreground">
                              {formatRupiah(methodPricing.total)}
                            </span>
                          </button>
                        );
                      })}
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
                          <span>Biaya Admin</span>
                          <span>{formatRupiah(pricing.paymentFee)}</span>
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
                        onClick={handleSubmitOrder}
                        className="h-11 w-full rounded-full text-sm font-semibold shadow-sm"
                      >
                        <ShoppingBag className="size-4" />
                        <span>Pesan Sekarang</span>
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
        showDescriptionModal={showDescriptionModal}
        onOpenDescriptionChange={setShowDescriptionModal}
        showReviewsModal={showReviewsModal}
        onOpenReviewsChange={setShowReviewsModal}
        showVoucherModal={showVoucherModal}
        onOpenVoucherChange={setShowVoucherModal}
        onApplyVoucher={handleApplyVoucher}
        invoiceCode={invoiceCode}
        onCloseInvoice={() => setInvoiceCode(null)}
        selectedPackage={selectedPackage}
        quantity={quantity}
        email={email}
        whatsapp={whatsapp}
        selectedPayment={selectedPayment}
        totalAmount={pricing.total}
      />
    </div>
  );
}
