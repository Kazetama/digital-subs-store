"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Layers3,
  Package,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import { ImageField } from "@/components/features/dashboard/image-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { INITIAL_ADMIN_CATEGORIES, slugify } from "@/data/dashboard";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  AdminProduct,
  AdminProductPackage,
  AdminProductStock,
  DigitalStockStatus,
  ProductEditorTab,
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
  readonly isActive: boolean;
}

const DEFAULT_PACKAGE_DRAFT: PackageDraft = {
  group: "Private",
  name: "",
  durationDays: 30,
  price: 25000,
  normalPrice: 45000,
  isActive: true,
};

interface ProductEditorDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly initialProduct: AdminProduct | null;
  readonly initialTab: ProductEditorTab;
  readonly onSave: (product: AdminProduct) => void;
}

export function ProductEditorDialog({
  open,
  onOpenChange,
  initialProduct,
  initialTab,
  onSave,
}: ProductEditorDialogProps) {
  const isEditing = initialProduct !== null;

  const [activeTab, setActiveTab] = React.useState<ProductEditorTab>(initialTab);

  // Tab 1: Info & Media state
  const [name, setName] = React.useState(initialProduct?.name ?? "");
  const [slug, setSlug] = React.useState(initialProduct?.slug ?? "");
  const [categoryId, setCategoryId] = React.useState(
    initialProduct?.categoryId ?? INITIAL_ADMIN_CATEGORIES[0]?.id ?? "ai"
  );
  const [shortDescription, setShortDescription] = React.useState(
    initialProduct?.shortDescription ?? ""
  );
  const [fullDescription, setFullDescription] = React.useState(
    initialProduct?.fullDescription ?? ""
  );
  const [thumbnailUrl, setThumbnailUrl] = React.useState(
    initialProduct?.thumbnailUrl ?? ""
  );
  const [bannerBgUrl, setBannerBgUrl] = React.useState(
    initialProduct?.bannerBgUrl ?? ""
  );
  const [isPopular, setIsPopular] = React.useState(
    initialProduct?.isPopular ?? false
  );
  const [popularRank, setPopularRank] = React.useState(
    initialProduct?.popularRank !== null &&
      initialProduct?.popularRank !== undefined
      ? String(initialProduct.popularRank)
      : ""
  );
  const [isActive, setIsActive] = React.useState(
    initialProduct?.isActive ?? true
  );

  // Tab 2: Packages state
  const [packages, setPackages] = React.useState<readonly AdminProductPackage[]>(
    initialProduct?.packages ?? []
  );
  const [editingPkgId, setEditingPkgId] = React.useState<string | null>(null);
  const [pkgDraft, setPkgDraft] = React.useState<PackageDraft>(
    DEFAULT_PACKAGE_DRAFT
  );
  const [pkgError, setPkgError] = React.useState("");

  // Tab 3: Digital Stocks state
  const [stocks, setStocks] = React.useState<readonly AdminProductStock[]>(
    initialProduct?.stocks ?? []
  );
  const [stockPackageId, setStockPackageId] = React.useState(
    initialProduct?.packages[0]?.id ?? ""
  );
  const [stockCredentialsInput, setStockCredentialsInput] = React.useState("");
  const [stockNotesInput, setStockNotesInput] = React.useState("");
  const [stockStatusInput, setStockStatusInput] =
    React.useState<DigitalStockStatus>("available");
  const [stockFilterPackageId, setStockFilterPackageId] =
    React.useState<string>("all");
  const [stockFilterStatus, setStockFilterStatus] =
    React.useState<string>("all");
  const [revealedIds, setRevealedIds] = React.useState<Record<string, boolean>>(
    {}
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [stockError, setStockError] = React.useState("");

  const [formError, setFormError] = React.useState("");

  const availableStockCount = stocks.filter(
    (s) => s.status === "available"
  ).length;

  const resolvedStockPackageId = packages.some((p) => p.id === stockPackageId)
    ? stockPackageId
    : (packages[0]?.id ?? "");

  const filteredStocks = React.useMemo(() => {
    return stocks.filter((item) => {
      const matchesPkg =
        stockFilterPackageId === "all" ||
        item.packageId === stockFilterPackageId;
      const matchesStatus =
        stockFilterStatus === "all" || item.status === stockFilterStatus;
      return matchesPkg && matchesStatus;
    });
  }, [stocks, stockFilterPackageId, stockFilterStatus]);

  const handleSavePackageDraft = () => {
    const trimmedName = pkgDraft.name.trim();
    if (!trimmedName) {
      setPkgError("Nama paket layanan wajib diisi.");
      return;
    }
    if (pkgDraft.price <= 0) {
      setPkgError("Harga jual harus lebih dari 0.");
      return;
    }

    if (editingPkgId) {
      setPackages((prev) =>
        prev.map((pkg) =>
          pkg.id === editingPkgId
            ? {
                ...pkg,
                group: pkgDraft.group,
                name: trimmedName,
                durationDays: Math.max(1, pkgDraft.durationDays),
                price: pkgDraft.price,
                normalPrice: Math.max(pkgDraft.price, pkgDraft.normalPrice),
                isActive: pkgDraft.isActive,
              }
            : pkg
        )
      );
      setEditingPkgId(null);
    } else {
      const newPkg: AdminProductPackage = {
        id: `pkg-${Date.now()}-${packages.length + 1}`,
        group: pkgDraft.group,
        name: trimmedName,
        durationDays: Math.max(1, pkgDraft.durationDays),
        price: pkgDraft.price,
        normalPrice: Math.max(pkgDraft.price, pkgDraft.normalPrice),
        isActive: pkgDraft.isActive,
      };
      setPackages((prev) => [...prev, newPkg]);
      if (!stockPackageId) {
        setStockPackageId(newPkg.id);
      }
    }

    setPkgDraft(DEFAULT_PACKAGE_DRAFT);
    setPkgError("");
  };

  const handleEditPackage = (pkg: AdminProductPackage) => {
    setEditingPkgId(pkg.id);
    setPkgDraft({
      group: pkg.group,
      name: pkg.name,
      durationDays: pkg.durationDays,
      price: pkg.price,
      normalPrice: pkg.normalPrice,
      isActive: pkg.isActive,
    });
    setPkgError("");
  };

  const handleDeletePackage = (pkgId: string) => {
    setPackages((prev) => prev.filter((p) => p.id !== pkgId));
    setStocks((prev) => prev.filter((s) => s.packageId !== pkgId));
    if (editingPkgId === pkgId) {
      setEditingPkgId(null);
      setPkgDraft(DEFAULT_PACKAGE_DRAFT);
    }
  };

  const handleAddStocks = () => {
    if (!resolvedStockPackageId) {
      setStockError("Buat atau pilih paket layanan terlebih dahulu.");
      return;
    }
    const lines = stockCredentialsInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setStockError("Masukkan minimal 1 baris kredensial akun / link invite.");
      return;
    }

    const nowLabel = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    const baseTime = Date.now();
    const newItems: AdminProductStock[] = lines.map((line, index) => ({
      id: `stk-${baseTime}-${index}`,
      packageId: resolvedStockPackageId,
      credential: line,
      notes: stockNotesInput.trim(),
      status: stockStatusInput,
      createdAt: nowLabel,
    }));

    setStocks((prev) => [...newItems, ...prev]);
    setStockCredentialsInput("");
    setStockNotesInput("");
    setStockError("");
  };

  const handleUpdateStockStatus = (
    stockId: string,
    status: DigitalStockStatus
  ) => {
    setStocks((prev) =>
      prev.map((item) => (item.id === stockId ? { ...item, status } : item))
    );
  };

  const handleDeleteStock = (stockId: string) => {
    setStocks((prev) => prev.filter((item) => item.id !== stockId));
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSaveProduct = () => {
    const trimmedName = name.trim();
    const resolvedSlug = slugify(slug || trimmedName);
    const matchedCat = INITIAL_ADMIN_CATEGORIES.find(
      (c) => c.id === categoryId
    );
    const parsedRank = popularRank.trim() ? Number(popularRank.trim()) : null;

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

    const result: AdminProduct = {
      id: initialProduct?.id ?? resolvedSlug,
      slug: resolvedSlug,
      name: trimmedName,
      categoryId,
      categoryName: matchedCat?.name ?? initialProduct?.categoryName ?? "Umum",
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      thumbnailUrl: thumbnailUrl.trim(),
      bannerBgUrl: bannerBgUrl.trim(),
      isPopular,
      popularRank:
        isPopular && parsedRank && !Number.isNaN(parsedRank) ? parsedRank : null,
      rating: initialProduct?.rating ?? "5.0",
      sold: initialProduct?.sold ?? 0,
      isActive,
      packages,
      stocks,
    };

    onSave(result);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-border/60 bg-card px-6 pt-5 pr-12 pb-4">
          <DialogTitle className="text-base font-bold sm:text-lg">
            {isEditing
              ? `Kelola Produk: ${initialProduct.name}`
              : "Tambah Produk Baru Lengkap"}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Atur informasi produk &amp; gambar, paket layanan, serta stok akun
            digital dalam satu tempat.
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
                3. Stok Akun ({availableStockCount}/{stocks.length})
              </span>
            </button>
          </div>
        </DialogHeader>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* TAB 1: INFO & MEDIA */}
          {activeTab === "info" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-12 sm:p-5">
                <div className="sm:col-span-5">
                  <ImageField
                    id="prod-thumb"
                    label="Gambar Aplikasi (1:1)"
                    hint="Ikon aplikasi untuk kartu katalog & halaman produk."
                    value={thumbnailUrl}
                    onChange={setThumbnailUrl}
                    aspect="square"
                  />
                </div>
                <div className="sm:col-span-7">
                  <ImageField
                    id="prod-banner"
                    label="Banner Latar Belakang (16:6)"
                    hint="Background header produk & kartu Paling Banyak Dibeli."
                    value={bannerBgUrl}
                    onChange={setBannerBgUrl}
                    aspect="banner"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-name"
                    className="block text-xs font-medium text-foreground"
                  >
                    Nama Produk
                  </label>
                  <Input
                    id="prod-name"
                    value={name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setName(nextName);
                      if (!isEditing) {
                        setSlug(slugify(nextName));
                      }
                      setFormError("");
                    }}
                    placeholder="Contoh: YT Music Premium"
                    className="h-9.5 rounded-lg text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-slug"
                    className="block text-xs font-medium text-foreground"
                  >
                    Slug URL
                  </label>
                  <Input
                    id="prod-slug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="yt-music-premium"
                    className="h-9.5 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-category"
                    className="block text-xs font-medium text-foreground"
                  >
                    Kategori
                  </label>
                  <div className="relative">
                    <select
                      id="prod-category"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {INITIAL_ADMIN_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="prod-rank"
                    className="block text-xs font-medium text-foreground"
                  >
                    Peringkat Populer (Opsional)
                  </label>
                  <Input
                    id="prod-rank"
                    type="number"
                    min={1}
                    max={10}
                    disabled={!isPopular}
                    value={popularRank}
                    onChange={(e) => setPopularRank(e.target.value)}
                    placeholder="1, 2, atau 3"
                    className="h-9.5 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prod-short"
                  className="block text-xs font-medium text-foreground"
                >
                  Deskripsi Singkat
                </label>
                <Input
                  id="prod-short"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Ringkasan singkat yang tampil di kartu katalog"
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="prod-full"
                  className="block text-xs font-medium text-foreground"
                >
                  Deskripsi Lengkap
                </label>
                <textarea
                  id="prod-full"
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Detail fitur, syarat garansi, dan info aktivasi..."
                  className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground select-none">
                  <input
                    type="checkbox"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                    className="size-4 rounded border-border accent-primary"
                  />
                  <span>Tampilkan di Paling Banyak Dibeli</span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground select-none">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="size-4 rounded border-border accent-primary"
                  />
                  <span>Produk Aktif</span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: PAKET LAYANAN */}
          {activeTab === "packages" && (
            <div className="space-y-5">
              <div className="space-y-3.5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                <p className="text-xs font-semibold text-foreground">
                  {editingPkgId
                    ? "Edit Paket Layanan"
                    : "Tambah Paket Layanan Baru"}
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
                        value={pkgDraft.group}
                        onChange={(e) =>
                          setPkgDraft((prev) => ({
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
                      Nama Paket
                    </label>
                    <Input
                      id="pkg-name"
                      value={pkgDraft.name}
                      onChange={(e) => {
                        setPkgDraft((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }));
                        setPkgError("");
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
                      value={pkgDraft.durationDays}
                      onChange={(e) =>
                        setPkgDraft((prev) => ({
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
                      value={pkgDraft.price}
                      onChange={(e) =>
                        setPkgDraft((prev) => ({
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
                      value={pkgDraft.normalPrice}
                      onChange={(e) =>
                        setPkgDraft((prev) => ({
                          ...prev,
                          normalPrice: Number(e.target.value) || 0,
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
                      checked={pkgDraft.isActive}
                      onChange={(e) =>
                        setPkgDraft((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="size-4 rounded border-border accent-primary"
                    />
                    <span>Paket Aktif</span>
                  </label>

                  <div className="flex items-center gap-2">
                    {editingPkgId && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingPkgId(null);
                          setPkgDraft(DEFAULT_PACKAGE_DRAFT);
                          setPkgError("");
                        }}
                        className="h-8.5 rounded-lg text-xs"
                      >
                        Batal Edit
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleSavePackageDraft}
                      className="h-8.5 rounded-lg px-3.5 text-xs font-semibold"
                    >
                      <Plus className="size-3.5" />
                      <span>
                        {editingPkgId ? "Update Paket" : "Tambah Paket"}
                      </span>
                    </Button>
                  </div>
                </div>

                {pkgError && (
                  <p className="text-xs font-medium text-destructive">
                    {pkgError}
                  </p>
                )}
              </div>

              {/* Existing Packages List */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-foreground">
                  Daftar Paket ({packages.length})
                </p>

                {packages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
                    Belum ada paket layanan. Tambahkan paket pertama untuk
                    produk ini di atas.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {packages.map((pkg) => {
                      const pkgAvailCount = stocks.filter(
                        (s) =>
                          s.packageId === pkg.id && s.status === "available"
                      ).length;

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
                              <Badge
                                variant={
                                  pkgAvailCount > 0 ? "secondary" : "outline"
                                }
                                className={cn(
                                  "text-[10px]",
                                  pkgAvailCount > 0
                                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                    : "text-muted-foreground"
                                )}
                              >
                                {pkgAvailCount} Stok Tersedia
                              </Badge>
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
                              onClick={() => handleEditPackage(pkg)}
                              aria-label={`Edit ${pkg.name}`}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDeletePackage(pkg.id)}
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
          )}

          {/* TAB 3: STOK AKUN DIGITAL */}
          {activeTab === "stocks" && (
            <div className="space-y-5">
              {packages.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-10 text-center">
                  <Layers3 className="size-8 text-muted-foreground/50" />
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    Belum Ada Paket Layanan
                  </p>
                  <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                    Tambahkan minimal 1 paket layanan terlebih dahulu agar stok
                    akun digital dapat dikaitkan ke paketnya.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveTab("packages")}
                    className="mt-4 rounded-full"
                  >
                    Buat Paket Layanan Dulu
                  </Button>
                </div>
              ) : (
                <>
                  {/* Add Stock Panel */}
                  <div className="space-y-3.5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
                    <p className="text-xs font-semibold text-foreground">
                      Tambah Stok Akun Digital (Bisa Banyak Sekaligus)
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label
                          htmlFor="stk-pkg"
                          className="block text-[11px] font-medium text-muted-foreground"
                        >
                          Untuk Paket Layanan
                        </label>
                        <div className="relative">
                          <select
                            id="stk-pkg"
                            value={resolvedStockPackageId}
                            onChange={(e) => {
                              setStockPackageId(e.target.value);
                              setStockError("");
                            }}
                            className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {packages.map((pkg) => (
                              <option key={pkg.id} value={pkg.id}>
                                {pkg.name} ({pkg.group})
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="stk-status"
                          className="block text-[11px] font-medium text-muted-foreground"
                        >
                          Status Awal
                        </label>
                        <div className="relative">
                          <select
                            id="stk-status"
                            value={stockStatusInput}
                            onChange={(e) =>
                              setStockStatusInput(
                                e.target.value as DigitalStockStatus
                              )
                            }
                            className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <option value="available">Tersedia</option>
                            <option value="reserved">Direservasi</option>
                            <option value="sold">Terjual</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="stk-creds"
                        className="block text-[11px] font-medium text-muted-foreground"
                      >
                        Kredensial Akun / Link Invite (1 baris = 1 stok akun)
                      </label>
                      <textarea
                        id="stk-creds"
                        rows={3}
                        value={stockCredentialsInput}
                        onChange={(e) => {
                          setStockCredentialsInput(e.target.value);
                          setStockError("");
                        }}
                        placeholder={
                          "akun1@subapps.id | Pass: Rahasia123\nakun2@subapps.id | Pass: Rahasia456"
                        }
                        className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <Input
                        value={stockNotesInput}
                        onChange={(e) => setStockNotesInput(e.target.value)}
                        placeholder="Catatan / panduan login (opsional)"
                        className="h-9.5 flex-1 rounded-lg text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleAddStocks}
                        className="h-9.5 shrink-0 rounded-lg px-4 text-xs font-semibold"
                      >
                        <Plus className="size-3.5" />
                        <span>Tambah ke Daftar Stok</span>
                      </Button>
                    </div>

                    {stockError && (
                      <p className="text-xs font-medium text-destructive">
                        {stockError}
                      </p>
                    )}
                  </div>

                  {/* Stock Filter + List */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground">
                        Daftar Stok ({filteredStocks.length})
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <select
                            value={stockFilterPackageId}
                            onChange={(e) =>
                              setStockFilterPackageId(e.target.value)
                            }
                            aria-label="Filter paket stok"
                            className="h-8 cursor-pointer appearance-none rounded-lg border border-input bg-background pr-7 pl-2.5 text-[11px] text-foreground outline-none"
                          >
                            <option value="all">Semua Paket</option>
                            {packages.map((pkg) => (
                              <option key={pkg.id} value={pkg.id}>
                                {pkg.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted-foreground" />
                        </div>

                        <div className="relative">
                          <select
                            value={stockFilterStatus}
                            onChange={(e) =>
                              setStockFilterStatus(e.target.value)
                            }
                            aria-label="Filter status stok"
                            className="h-8 cursor-pointer appearance-none rounded-lg border border-input bg-background pr-7 pl-2.5 text-[11px] text-foreground outline-none"
                          >
                            <option value="all">Semua Status</option>
                            <option value="available">Tersedia</option>
                            <option value="reserved">Direservasi</option>
                            <option value="sold">Terjual</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted-foreground" />
                        </div>
                      </div>
                    </div>

                    {filteredStocks.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
                        Belum ada stok akun untuk filter ini.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredStocks.map((item) => {
                          const pkgName =
                            packages.find((p) => p.id === item.packageId)
                              ?.name ?? "Paket";
                          const isRevealed = Boolean(revealedIds[item.id]);

                          return (
                            <div
                              key={item.id}
                              className="space-y-2 rounded-xl border border-border/70 bg-card/70 p-3.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-foreground">
                                    {pkgName}
                                  </span>
                                  <span className="text-[11px] text-muted-foreground">
                                    &bull; {item.createdAt}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <select
                                    value={item.status}
                                    onChange={(e) =>
                                      handleUpdateStockStatus(
                                        item.id,
                                        e.target.value as DigitalStockStatus
                                      )
                                    }
                                    aria-label="Ubah status stok"
                                    className={cn(
                                      "h-7 cursor-pointer rounded-full border px-2.5 text-[11px] font-semibold outline-none",
                                      item.status === "available" &&
                                        "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                                      item.status === "reserved" &&
                                        "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
                                      item.status === "sold" &&
                                        "border-border bg-muted text-muted-foreground"
                                    )}
                                  >
                                    <option value="available">Tersedia</option>
                                    <option value="reserved">
                                      Direservasi
                                    </option>
                                    <option value="sold">Terjual</option>
                                  </select>

                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    onClick={() => handleDeleteStock(item.id)}
                                    aria-label="Hapus stok"
                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <Trash2 className="size-3.5" />
                                  </Button>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="min-w-0 flex-1 truncate rounded-md bg-muted/70 px-2.5 py-1 font-mono text-[11px] text-foreground">
                                  {isRevealed
                                    ? item.credential
                                    : "••••••••••••••••••••••••"}
                                </span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  onClick={() =>
                                    setRevealedIds((prev) => ({
                                      ...prev,
                                      [item.id]: !prev[item.id],
                                    }))
                                  }
                                  aria-label={
                                    isRevealed
                                      ? "Sembunyikan kredensial"
                                      : "Tampilkan kredensial"
                                  }
                                >
                                  {isRevealed ? (
                                    <EyeOff className="size-3.5" />
                                  ) : (
                                    <Eye className="size-3.5" />
                                  )}
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  onClick={() =>
                                    handleCopy(item.id, item.credential)
                                  }
                                  aria-label="Salin kredensial"
                                >
                                  {copiedId === item.id ? (
                                    <Check className="size-3.5 text-emerald-500" />
                                  ) : (
                                    <Copy className="size-3.5" />
                                  )}
                                </Button>
                              </div>

                              {item.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  Catatan: {item.notes}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Clean Padded Sticky Footer (no negative margins) */}
        <div className="flex shrink-0 flex-col gap-3 border-t border-border/60 bg-muted/30 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-4 text-xs font-medium text-destructive">
            {formError}
          </div>
          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9.5 rounded-xl px-4 text-xs font-medium sm:text-sm"
            >
              Batal
            </Button>
            <Button
              type="button"
              onClick={handleSaveProduct}
              className="h-9.5 rounded-xl px-5 text-xs font-semibold sm:text-sm"
            >
              {isEditing ? "Simpan Semua Perubahan" : "Simpan Produk"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
