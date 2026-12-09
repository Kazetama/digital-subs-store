"use client";

import * as React from "react";
import {
  ChevronDown,
  ImageIcon,
  KeyRound,
  Layers3,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import { TablePagination } from "@/components/common/table-pagination";
import { ProductEditorDialog } from "@/components/features/dashboard/product-editor-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  getDashboardInventorySummary,
  getProductStockStats,
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_PRODUCTS,
} from "@/data/dashboard";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AdminProduct, ProductEditorTab } from "@/types";

export function ProductsCrud() {
  const [products, setProducts] = React.useState<readonly AdminProduct[]>(
    INITIAL_ADMIN_PRODUCTS
  );
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [pageSize, setPageSize] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);

  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] =
    React.useState<AdminProduct | null>(null);
  const [editorTab, setEditorTab] = React.useState<ProductEditorTab>("info");
  const [editorSession, setEditorSession] = React.useState(0);

  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminProduct | null>(null);

  const summary = React.useMemo(
    () => getDashboardInventorySummary(products),
    [products]
  );

  const missingMediaCount = React.useMemo(
    () =>
      products.filter((p) => !p.thumbnailUrl || !p.bannerBgUrl).length,
    [products]
  );

  const filteredProducts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCat =
        categoryFilter === "all" || product.categoryId === categoryFilter;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q) ||
        product.categoryName.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = React.useMemo(
    () =>
      filteredProducts.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
      ),
    [filteredProducts, safePage, pageSize]
  );

  const openEditor = (product: AdminProduct | null, tab: ProductEditorTab) => {
    setEditingProduct(product);
    setEditorTab(tab);
    setEditorSession((s) => s + 1);
    setEditorOpen(true);
  };

  const handleSaveProduct = (saved: AdminProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...prev];
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Top 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Total Produk
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {summary.totalProducts}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Package className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Paket Layanan
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {summary.totalPackages}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400">
              <Layers3 className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Stok Akun Tersedia
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {summary.totalAvailableStocks}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <KeyRound className="size-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
          <CardContent className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Belum Ada Gambar
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
                {missingMediaCount}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <ImageIcon className="size-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Unified Desktop Table Card */}
      <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm md:block">
        {/* Integrated Toolbar Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/15 px-5 py-3.5">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative w-64 sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari produk aplikasi..."
                className="h-9 rounded-xl bg-background pl-9 text-xs sm:text-sm"
              />
            </div>

            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter kategori produk"
                className="h-9 w-48 cursor-pointer appearance-none rounded-xl border border-input bg-background pr-8 pl-3 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">Semua Kategori</option>
                {INITIAL_ADMIN_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <Button
            type="button"
            onClick={() => openEditor(null, "info")}
            className="h-9 shrink-0 rounded-xl px-4 text-xs font-semibold sm:text-sm"
          >
            <Plus className="size-4" />
            <span>Tambah Produk</span>
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Aplikasi</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Media</th>
                <th className="px-4 py-3">Paket Layanan</th>
                <th className="px-4 py-3">Stok Akun</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    Tidak ada produk yang ditemukan.
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((product) => {
                  const stats = getProductStockStats(product);

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted">
                            {product.thumbnailUrl ? (
                              <div
                                role="img"
                                aria-label={product.name}
                                className="h-full w-full bg-cover bg-center"
                                style={{
                                  backgroundImage: `url("${product.thumbnailUrl}")`,
                                }}
                              />
                            ) : (
                              <ImageIcon className="size-4 text-muted-foreground/60" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate font-semibold text-foreground">
                                {product.name}
                              </p>
                              {product.isPopular && (
                                <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                              )}
                            </div>
                            <p className="truncate font-mono text-[11px] text-muted-foreground">
                              /produk/{product.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-[11px]">
                          {product.categoryName}
                        </Badge>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={
                              product.thumbnailUrl ? "secondary" : "outline"
                            }
                            className={cn(
                              "text-[10px]",
                              product.thumbnailUrl
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                : "text-muted-foreground"
                            )}
                          >
                            Ikon: {product.thumbnailUrl ? "Ada" : "Kosong"}
                          </Badge>
                          <Badge
                            variant={
                              product.bannerBgUrl ? "secondary" : "outline"
                            }
                            className={cn(
                              "text-[10px]",
                              product.bannerBgUrl
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                : "text-muted-foreground"
                            )}
                          >
                            BG: {product.bannerBgUrl ? "Ada" : "Kosong"}
                          </Badge>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openEditor(product, "packages")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border/70 bg-background/80 px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
                        >
                          <Layers3 className="size-3 text-muted-foreground" />
                          <span>{product.packages.length} Paket</span>
                          {stats.lowestPrice !== null && (
                            <span className="text-muted-foreground">
                              &bull; Mulai {formatRupiah(stats.lowestPrice)}
                            </span>
                          )}
                        </button>
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openEditor(product, "stocks")}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-85",
                            stats.availableCount > 0
                              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          )}
                        >
                          <KeyRound className="size-3" />
                          <span>
                            {stats.availableCount > 0
                              ? `${stats.availableCount} Tersedia`
                              : "Kosong"}
                          </span>
                        </button>
                      </td>

                      <td className="px-4 py-3">
                        <Badge
                          variant={product.isActive ? "secondary" : "outline"}
                          className={
                            product.isActive
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "text-muted-foreground"
                          }
                        >
                          {product.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </td>

                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEditor(product, "info")}
                            aria-label={`Kelola ${product.name}`}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Hapus ${product.name}`}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredProducts.length}
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
          itemLabel="produk"
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Mobile Toolbar + Cards + Pagination */}
      <div className="space-y-3 md:hidden">
        <div className="flex flex-col gap-2.5 rounded-2xl border border-border/70 bg-card/90 p-3.5 shadow-xs backdrop-blur-sm">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari produk aplikasi..."
              className="h-9 rounded-xl bg-background pl-9 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter kategori produk"
                className="h-9 w-full cursor-pointer appearance-none rounded-xl border border-input bg-background pr-8 pl-3 text-xs font-medium text-foreground outline-none"
              >
                <option value="all">Semua Kategori</option>
                {INITIAL_ADMIN_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>

            <Button
              type="button"
              onClick={() => openEditor(null, "info")}
              className="h-9 shrink-0 rounded-xl px-3.5 text-xs font-semibold"
            >
              <Plus className="size-4" />
              <span>Tambah</span>
            </Button>
          </div>
        </div>

        {paginatedProducts.map((product) => {
          const stats = getProductStockStats(product);

          return (
            <div
              key={product.id}
              className="rounded-2xl border border-border/70 bg-card/90 p-4 shadow-xs backdrop-blur-sm"
            >
              <div className="flex items-start gap-3">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted">
                  {product.thumbnailUrl ? (
                    <div
                      role="img"
                      aria-label={product.name}
                      className="h-full w-full bg-cover bg-center"
                      style={{
                        backgroundImage: `url("${product.thumbnailUrl}")`,
                      }}
                    />
                  ) : (
                    <ImageIcon className="size-4 text-muted-foreground/60" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {product.name}
                    </p>
                    <Badge
                      variant={product.isActive ? "secondary" : "outline"}
                      className={
                        product.isActive
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "text-muted-foreground"
                      }
                    >
                      {product.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {product.categoryName} &bull; {product.packages.length}{" "}
                    Paket &bull; {stats.availableCount} Stok Tersedia
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      Ikon: {product.thumbnailUrl ? "Ada" : "Kosong"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      BG: {product.bannerBgUrl ? "Ada" : "Kosong"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap justify-end gap-1.5 border-t border-border/50 pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => openEditor(product, "packages")}
                  className="rounded-lg"
                >
                  <Layers3 className="size-3" />
                  <span>Paket</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => openEditor(product, "stocks")}
                  className="rounded-lg"
                >
                  <KeyRound className="size-3" />
                  <span>Stok</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => openEditor(product, "info")}
                  className="rounded-lg"
                >
                  <Pencil className="size-3" />
                  <span>Edit</span>
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="xs"
                  onClick={() => setDeleteTarget(product)}
                  className="rounded-lg"
                >
                  <Trash2 className="size-3" />
                  <span>Hapus</span>
                </Button>
              </div>
            </div>
          );
        })}

        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
          <TablePagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredProducts.length}
            pageSize={pageSize}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            }}
            itemLabel="produk"
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Unified 3-Tab Product Editor Dialog */}
      <ProductEditorDialog
        key={`${editingProduct?.id ?? "new"}-${editorTab}-${editorSession}`}
        open={editorOpen}
        onOpenChange={setEditorOpen}
        initialProduct={editingProduct}
        initialTab={editorTab}
        onSave={handleSaveProduct}
      />

      {/* Delete Confirmation Dialog (Clean Padded Footer) */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
          <DialogHeader className="pr-8">
            <DialogTitle>Hapus Produk?</DialogTitle>
            <DialogDescription>
              Produk <strong>{deleteTarget?.name}</strong> beserta paket dan
              stoknya akan dihapus dari daftar tampilan sementara.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl px-4"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              className="rounded-xl px-4"
            >
              Hapus
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
