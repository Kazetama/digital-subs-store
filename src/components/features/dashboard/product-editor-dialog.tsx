"use client";

import * as React from "react";
import { KeyRound, Layers3, Loader2, Package } from "lucide-react";

import {
  ProductInfoTab,
  type ProductInfoState,
} from "@/components/features/dashboard/product-info-tab";
import { ProductPackagesTab } from "@/components/features/dashboard/product-packages-tab";
import { ProductStocksTab } from "@/components/features/dashboard/product-stocks-tab";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { slugify } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminCategory,
  AdminProduct,
  AdminProductPackage,
  AdminProductStock,
  ProductEditorTab,
} from "@/types";

interface ProductEditorDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly categories: readonly AdminCategory[];
  readonly initialProduct: AdminProduct | null;
  readonly initialTab: ProductEditorTab;
  readonly onSaved: (product: AdminProduct) => void;
}

export function ProductEditorDialog({
  open,
  onOpenChange,
  categories,
  initialProduct,
  initialTab,
  onSaved,
}: ProductEditorDialogProps) {
  const isEditing = initialProduct !== null;

  const [activeTab, setActiveTab] = React.useState<ProductEditorTab>(initialTab);
  const [info, setInfo] = React.useState<ProductInfoState>({
    name: initialProduct?.name ?? "",
    slug: initialProduct?.slug ?? "",
    categoryId: initialProduct?.categoryId ?? categories[0]?.id ?? "",
    shortDescription: initialProduct?.shortDescription ?? "",
    fullDescription: initialProduct?.fullDescription ?? "",
    thumbnailUrl: initialProduct?.thumbnailUrl ?? "",
    bannerBgUrl: initialProduct?.bannerBgUrl ?? "",
    isPopular: initialProduct?.isPopular ?? false,
    popularRank:
      initialProduct?.popularRank !== null &&
      initialProduct?.popularRank !== undefined
        ? String(initialProduct.popularRank)
        : "",
    rating: initialProduct?.rating ?? "5.0",
    satisfaction: initialProduct?.satisfaction ?? 98,
    sold: initialProduct?.sold ?? 0,
    isActive: initialProduct?.isActive ?? true,
  });

  const [packages, setPackages] = React.useState<readonly AdminProductPackage[]>(
    initialProduct?.packages ?? []
  );
  const [stocks, setStocks] = React.useState<readonly AdminProductStock[]>(
    initialProduct?.stocks ?? []
  );
  const [defaultStockPkgId, setDefaultStockPkgId] = React.useState(
    initialProduct?.packages[0]?.id ?? ""
  );
  const [formError, setFormError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const availablePoolStocksCount = stocks.filter(
    (s) => s.status === "available"
  ).length;

  const handleDeletePackage = (pkgId: string) => {
    setPackages((prev) => prev.filter((p) => p.id !== pkgId));
    setStocks((prev) => prev.filter((s) => s.packageId !== pkgId));
  };

  const handleSaveProduct = async () => {
    const trimmedName = info.name.trim();
    const resolvedSlug = slugify(info.slug || trimmedName);
    const parsedRank = info.popularRank.trim()
      ? Number(info.popularRank.trim())
      : null;

    if (!trimmedName) {
      setFormError("Nama produk wajib diisi pada tab Info & Media.");
      setActiveTab("info");
      return;
    }
    if (!resolvedSlug) {
      setFormError("Slug produk tidak valid.");
      setActiveTab("info");
      return;
    }
    if (!info.categoryId) {
      setFormError("Pilih kategori produk terlebih dahulu.");
      setActiveTab("info");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct.id}`
        : "/api/admin/products";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          slug: resolvedSlug,
          categoryId: info.categoryId,
          shortDescription: info.shortDescription.trim(),
          fullDescription: info.fullDescription.trim(),
          thumbnailUrl: info.thumbnailUrl.trim(),
          bannerBgUrl: info.bannerBgUrl.trim(),
          isPopular: info.isPopular,
          popularRank:
            info.isPopular && parsedRank && !Number.isNaN(parsedRank)
              ? parsedRank
              : null,
          rating: Number.parseFloat(info.rating) || 5.0,
          satisfaction: info.satisfaction,
          sold: info.sold,
          isActive: info.isActive,
          packages: packages.map((p) => ({
            id: p.id,
            group: p.group,
            name: p.name,
            durationDays: p.durationDays,
            price: p.price,
            normalPrice: p.normalPrice,
            fulfillmentMode: p.fulfillmentMode,
            manualStock: p.manualStock,
            isActive: p.isActive,
          })),
          stocks: stocks.map((s) => ({
            id: s.id,
            packageId: s.packageId,
            credential: s.credential,
            notes: s.notes,
            status: s.status,
          })),
        }),
      });

      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly product?: AdminProduct;
        readonly error?: string;
      };

      if (!res.ok || !data.ok || !data.product) {
        setFormError(data.error ?? "Gagal menyimpan produk ke database.");
        return;
      }

      onSaved(data.product);
      onOpenChange(false);
    } catch {
      setFormError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-border/60 bg-card px-6 pt-5 pr-12 pb-4">
          <DialogTitle className="text-base font-bold sm:text-lg">
            {isEditing
              ? `Kelola Produk: ${initialProduct.name}`
              : "Tambah Produk Baru Lengkap"}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Seluruh data, gambar, paket, dan stok langsung tersinkron ke halaman
            pengguna di Turso.
          </DialogDescription>

          {/* 3-Tab Switcher */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab("info")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                activeTab === "info"
                  ? "border-foreground bg-foreground text-background shadow-xs"
                  : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              <Package className="size-3.5" />
              <span>1. Info &amp; Media</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("packages")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                activeTab === "packages"
                  ? "border-foreground bg-foreground text-background shadow-xs"
                  : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              <Layers3 className="size-3.5" />
              <span>2. Paket Layanan ({packages.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("stocks")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                activeTab === "stocks"
                  ? "border-foreground bg-foreground text-background shadow-xs"
                  : "border-border/70 bg-muted/40 text-muted-foreground hover:text-foreground"
              )}
            >
              <KeyRound className="size-3.5" />
              <span>
                3. Stok Akun ({availablePoolStocksCount}/{stocks.length})
              </span>
            </button>
          </div>
        </DialogHeader>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === "info" && (
            <ProductInfoTab
              isEditing={isEditing}
              categories={categories}
              value={info}
              onChange={setInfo}
              onClearError={() => setFormError("")}
            />
          )}

          {activeTab === "packages" && (
            <ProductPackagesTab
              packages={packages}
              stocks={stocks}
              onChangePackages={setPackages}
              onDeletePackage={handleDeletePackage}
              onCreatedPackage={(pkgId) => {
                if (!defaultStockPkgId) setDefaultStockPkgId(pkgId);
              }}
            />
          )}

          {activeTab === "stocks" && (
            <ProductStocksTab
              packages={packages}
              stocks={stocks}
              defaultPackageId={defaultStockPkgId}
              onChangeStocks={setStocks}
              onSwitchToPackagesTab={() => setActiveTab("packages")}
            />
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-col gap-3 border-t border-border/60 bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-4 text-xs font-medium text-destructive">
            {formError}
          </div>
          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
              className="h-9.5 rounded-xl px-4 text-xs font-medium sm:text-sm"
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={saving}
              onClick={handleSaveProduct}
              className="h-9.5 rounded-xl px-5 text-xs font-semibold sm:text-sm"
            >
              {saving && <Loader2 className="size-4 animate-spin" />}
              <span>
                {isEditing ? "Simpan ke Turso" : "Buat Produk"}
              </span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
