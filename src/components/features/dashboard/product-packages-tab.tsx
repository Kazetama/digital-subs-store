"use client";

import * as React from "react";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminProductPackage,
  AdminProductStock,
  PackageFulfillmentMode,
  ProductPackageGroup,
} from "@/types";

const PACKAGE_GROUPS: readonly ProductPackageGroup[] = [
  "Private",
  "Sharing",
  "Family",
];

interface PackageDraft {
  readonly group: ProductPackageGroup;
  readonly name: string;
  readonly durationDays: number;
  readonly price: number;
  readonly normalPrice: number;
  readonly fulfillmentMode: PackageFulfillmentMode;
  readonly manualStock: number;
  readonly isActive: boolean;
}

const DEFAULT_DRAFT: PackageDraft = {
  group: "Private",
  name: "",
  durationDays: 30,
  price: 25000,
  normalPrice: 45000,
  fulfillmentMode: "credential_pool",
  manualStock: 5,
  isActive: true,
};

interface ProductPackagesTabProps {
  readonly packages: readonly AdminProductPackage[];
  readonly stocks: readonly AdminProductStock[];
  readonly onChangePackages: (next: readonly AdminProductPackage[]) => void;
  readonly onDeletePackage: (pkgId: string) => void;
  readonly onCreatedPackage?: (pkgId: string) => void;
}

export function ProductPackagesTab({
  packages,
  stocks,
  onChangePackages,
  onDeletePackage,
  onCreatedPackage,
}: ProductPackagesTabProps) {
  const [editingPkgId, setEditingPkgId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<PackageDraft>(DEFAULT_DRAFT);
  const [error, setError] = React.useState("");

  const handleSaveDraft = () => {
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setError("Nama paket layanan wajib diisi.");
      return;
    }
    if (draft.price <= 0) {
      setError("Harga jual harus lebih dari 0.");
      return;
    }

    if (editingPkgId) {
      onChangePackages(
        packages.map((pkg) => {
          if (pkg.id !== editingPkgId) return pkg;
          const availCount = stocks.filter(
            (s) => s.packageId === pkg.id && s.status === "available"
          ).length;
          return {
            ...pkg,
            group: draft.group,
            name: trimmedName,
            durationDays: Math.max(1, draft.durationDays),
            price: draft.price,
            normalPrice: Math.max(draft.price, draft.normalPrice),
            fulfillmentMode: draft.fulfillmentMode,
            manualStock: Math.max(0, draft.manualStock),
            availableStockCount: availCount,
            effectiveStock:
              draft.fulfillmentMode === "manual_invite"
                ? Math.max(0, draft.manualStock)
                : availCount,
            isActive: draft.isActive,
          };
        })
      );
      setEditingPkgId(null);
    } else {
      const newId = `pkg-${Date.now()}-${packages.length + 1}`;
      const newPkg: AdminProductPackage = {
        id: newId,
        group: draft.group,
        name: trimmedName,
        durationDays: Math.max(1, draft.durationDays),
        price: draft.price,
        normalPrice: Math.max(draft.price, draft.normalPrice),
        fulfillmentMode: draft.fulfillmentMode,
        manualStock: Math.max(0, draft.manualStock),
        availableStockCount: 0,
        effectiveStock:
          draft.fulfillmentMode === "manual_invite"
            ? Math.max(0, draft.manualStock)
            : 0,
        sortOrder: packages.length + 1,
        isActive: draft.isActive,
      };
      onChangePackages([...packages, newPkg]);
      onCreatedPackage?.(newId);
    }

    setDraft(DEFAULT_DRAFT);
    setError("");
  };

  const handleEdit = (pkg: AdminProductPackage) => {
    setEditingPkgId(pkg.id);
    setDraft({
      group: pkg.group,
      name: pkg.name,
      durationDays: pkg.durationDays,
      price: pkg.price,
      normalPrice: pkg.normalPrice,
      fulfillmentMode: pkg.fulfillmentMode,
      manualStock: pkg.manualStock,
      isActive: pkg.isActive,
    });
    setError("");
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3.5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
        <p className="text-xs font-semibold text-foreground">
          {editingPkgId ? "Edit Paket Layanan" : "Tambah Paket Layanan Baru"}
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label
              htmlFor="pkg-group"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Grup Varian
            </label>
            <div className="relative">
              <select
                id="pkg-group"
                value={draft.group}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    group: e.target.value as ProductPackageGroup,
                  }))
                }
                className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {PACKAGE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label
              htmlFor="pkg-name"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Nama Paket (Tampil di Checkout)
            </label>
            <Input
              id="pkg-name"
              value={draft.name}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, name: e.target.value }));
                setError("");
              }}
              placeholder="Contoh: YT Music Family - 1 Bulan"
              className="h-9.5 rounded-lg text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label
              htmlFor="pkg-duration"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Durasi (Hari)
            </label>
            <Input
              id="pkg-duration"
              type="number"
              min={1}
              value={draft.durationDays}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  durationDays: Number(e.target.value) || 1,
                }))
              }
              className="h-9.5 rounded-lg text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pkg-price"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Harga Jual (Rp)
            </label>
            <Input
              id="pkg-price"
              type="number"
              min={0}
              value={draft.price}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  price: Number(e.target.value) || 0,
                }))
              }
              className="h-9.5 rounded-lg text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pkg-normal"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Harga Normal (Rp)
            </label>
            <Input
              id="pkg-normal"
              type="number"
              min={0}
              value={draft.normalPrice}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  normalPrice: Number(e.target.value) || 0,
                }))
              }
              className="h-9.5 rounded-lg text-xs sm:text-sm"
            />
          </div>
        </div>

        {/* Fulfillment Mode & Manual Slot Quota */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="pkg-mode"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Mode Stok &amp; Pemenuhan
            </label>
            <div className="relative">
              <select
                id="pkg-mode"
                value={draft.fulfillmentMode}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    fulfillmentMode: e.target.value as PackageFulfillmentMode,
                  }))
                }
                className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="credential_pool">
                  Stok Akun Otomatis (dari Tab 3 Stok Akun)
                </option>
                <option value="manual_invite">
                  Kuota Slot / Invite Email Pembeli
                </option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pkg-manual-stock"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              {draft.fulfillmentMode === "manual_invite"
                ? "Jumlah Slot Tersedia (Tampil di Storefront)"
                : "Slot Manual (Nonaktif pada mode Stok Akun)"}
            </label>
            <Input
              id="pkg-manual-stock"
              type="number"
              min={0}
              disabled={draft.fulfillmentMode !== "manual_invite"}
              value={draft.manualStock}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  manualStock: Math.max(0, Number(e.target.value) || 0),
                }))
              }
              className="h-9.5 rounded-lg text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground select-none">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, isActive: e.target.checked }))
              }
              className="size-4 rounded border-border accent-primary"
            />
            <span>Paket Aktif di Checkout</span>
          </label>

          <div className="flex items-center gap-2">
            {editingPkgId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingPkgId(null);
                  setDraft(DEFAULT_DRAFT);
                  setError("");
                }}
                className="h-8.5 rounded-lg text-xs"
              >
                Batal Edit
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={handleSaveDraft}
              className="h-8.5 rounded-lg px-3.5 text-xs font-semibold"
            >
              <Plus className="size-3.5" />
              <span>{editingPkgId ? "Update Paket" : "Tambah Paket"}</span>
            </Button>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>

      {/* Existing Packages List */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-foreground">
          Daftar Paket ({packages.length})
        </p>

        {packages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
            Belum ada paket layanan. Tambahkan paket pertama di atas agar produk
            bisa dibeli di storefront.
          </div>
        ) : (
          <div className="space-y-2">
            {packages.map((pkg) => {
              const poolCount = stocks.filter(
                (s) => s.packageId === pkg.id && s.status === "available"
              ).length;
              const liveStock =
                pkg.fulfillmentMode === "manual_invite"
                  ? pkg.manualStock
                  : poolCount;

              return (
                <div
                  key={pkg.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/70 px-4 py-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-foreground sm:text-sm">
                        {pkg.name}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {pkg.group}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {pkg.fulfillmentMode === "credential_pool"
                          ? "Stok Akun"
                          : "Slot Invite"}
                      </Badge>
                      <Badge
                        variant={liveStock > 0 ? "secondary" : "outline"}
                        className={cn(
                          "text-[10px]",
                          liveStock > 0
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        )}
                      >
                        Stok Storefront: {liveStock}
                      </Badge>
                      {!pkg.isActive && (
                        <Badge
                          variant="outline"
                          className="text-[10px] text-muted-foreground"
                        >
                          Nonaktif
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {pkg.durationDays} hari &bull;{" "}
                      <strong className="text-foreground">
                        {formatRupiah(pkg.price)}
                      </strong>{" "}
                      <span className="line-through">
                        {formatRupiah(pkg.normalPrice)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleEdit(pkg)}
                      aria-label={`Edit ${pkg.name}`}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        if (editingPkgId === pkg.id) {
                          setEditingPkgId(null);
                          setDraft(DEFAULT_DRAFT);
                        }
                        onDeletePackage(pkg.id);
                      }}
                      aria-label={`Hapus ${pkg.name}`}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
