"use client";

import * as React from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";

import { TablePagination } from "@/components/common/table-pagination";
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
import type { AdminCategory } from "@/types";

interface CategoryFormState {
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  description: "",
  sortOrder: 1,
  isActive: true,
};

export function CategoriesCrud() {
  const [categories, setCategories] = React.useState<readonly AdminCategory[]>(
    INITIAL_ADMIN_CATEGORIES
  );
  const [searchQuery, setSearchQuery] = React.useState("");
  const [pageSize, setPageSize] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<CategoryFormState>(EMPTY_FORM);
  const [formError, setFormError] = React.useState("");
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminCategory | null>(null);

  const filteredCategories = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...categories]
      .filter(
        (cat) =>
          !q ||
          cat.name.toLowerCase().includes(q) ||
          cat.slug.toLowerCase().includes(q) ||
          cat.description.toLowerCase().includes(q)
      )
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCategories = React.useMemo(
    () =>
      filteredCategories.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
      ),
    [filteredCategories, safePage, pageSize]
  );

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: categories.length + 1,
    });
    setFormError("");
    setDialogOpen(true);
  };

  const openEdit = (category: AdminCategory) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
    setFormError("");
    setDialogOpen(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const resolvedSlug = slugify(form.slug || trimmedName);

    if (!trimmedName) {
      setFormError("Nama kategori wajib diisi.");
      return;
    }
    if (!resolvedSlug) {
      setFormError("Slug kategori tidak valid.");
      return;
    }

    if (editingId) {
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === editingId
            ? {
                ...cat,
                name: trimmedName,
                slug: resolvedSlug,
                description: form.description.trim(),
                sortOrder: Math.max(1, form.sortOrder),
                isActive: form.isActive,
              }
            : cat
        )
      );
    } else {
      const newCategory: AdminCategory = {
        id: `cat-${Date.now()}`,
        name: trimmedName,
        slug: resolvedSlug,
        description: form.description.trim(),
        sortOrder: Math.max(1, form.sortOrder),
        isActive: form.isActive,
      };
      setCategories((prev) => [...prev, newCategory]);
    }

    setDialogOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Unified Desktop Table Card */}
      <div className="hidden overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm md:block">
        {/* Integrated Toolbar Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/15 px-5 py-3.5">
          <div className="relative w-64 sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari kategori..."
              className="h-9 rounded-xl bg-background pl-9 text-xs sm:text-sm"
            />
          </div>

          <Button
            type="button"
            onClick={openCreate}
            className="h-9 rounded-xl px-4 text-xs font-semibold sm:text-sm"
          >
            <Plus className="size-4" />
            <span>Tambah Kategori</span>
          </Button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Urutan</th>
                <th className="px-4 py-3">Nama Kategori</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Deskripsi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {paginatedCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    Tidak ada kategori yang sesuai.
                  </td>
                </tr>
              ) : (
                paginatedCategories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="transition-colors hover:bg-muted/35"
                  >
                    <td className="px-5 py-3 font-mono font-semibold text-muted-foreground">
                      #{cat.sortOrder}
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">
                      {cat.slug}
                    </td>
                    <td className="max-w-sm truncate px-4 py-3 text-muted-foreground">
                      {cat.description || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={cat.isActive ? "secondary" : "outline"}
                        className={
                          cat.isActive
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }
                      >
                        {cat.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleteTarget(cat)}
                          aria-label={`Hapus ${cat.name}`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filteredCategories.length}
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
          itemLabel="kategori"
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Mobile Toolbar + Cards + Pagination */}
      <div className="space-y-3 md:hidden">
        <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card/90 p-3.5 shadow-xs backdrop-blur-sm">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari kategori..."
              className="h-9 rounded-xl bg-background pl-9 text-xs"
            />
          </div>

          <Button
            type="button"
            onClick={openCreate}
            className="h-9 shrink-0 rounded-xl px-3.5 text-xs font-semibold"
          >
            <Plus className="size-4" />
            <span>Tambah</span>
          </Button>
        </div>

        {paginatedCategories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-border/70 bg-card/90 p-4 shadow-xs backdrop-blur-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {cat.name}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  /{cat.slug} &bull; Urutan #{cat.sortOrder}
                </p>
              </div>
              <Badge
                variant={cat.isActive ? "secondary" : "outline"}
                className={
                  cat.isActive
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground"
                }
              >
                {cat.isActive ? "Aktif" : "Nonaktif"}
              </Badge>
            </div>
            {cat.description && (
              <p className="mt-2 text-xs text-muted-foreground">
                {cat.description}
              </p>
            )}
            <div className="mt-3 flex justify-end gap-2 border-t border-border/50 pt-3">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => openEdit(cat)}
                className="rounded-lg"
              >
                <Pencil className="size-3" />
                <span>Edit</span>
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="xs"
                onClick={() => setDeleteTarget(cat)}
                className="rounded-lg"
              >
                <Trash2 className="size-3" />
                <span>Hapus</span>
              </Button>
            </div>
          </div>
        ))}

        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
          <TablePagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredCategories.length}
            pageSize={pageSize}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setCurrentPage(1);
            }}
            itemLabel="kategori"
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      {/* Create / Edit Dialog (Clean Padded Layout) */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md">
          <DialogHeader className="border-b border-border/60 bg-card px-6 pt-5 pr-12 pb-4">
            <DialogTitle className="text-base font-bold">
              {editingId ? "Edit Kategori" : "Tambah Kategori Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Atur nama, slug URL, urutan tampil, dan status kategori.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave}>
            <div className="space-y-4 px-6 py-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-medium text-foreground"
                >
                  Nama Kategori
                </label>
                <Input
                  id="cat-name"
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: editingId ? prev.slug : slugify(nextName),
                    }));
                    setFormError("");
                  }}
                  placeholder="Contoh: AI & Produktivitas"
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cat-slug"
                    className="block text-xs font-medium text-foreground"
                  >
                    Slug
                  </label>
                  <Input
                    id="cat-slug"
                    value={form.slug}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, slug: e.target.value }))
                    }
                    placeholder="ai-produktivitas"
                    className="h-9.5 rounded-lg font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cat-order"
                    className="block text-xs font-medium text-foreground"
                  >
                    Urutan Tampil
                  </label>
                  <Input
                    id="cat-order"
                    type="number"
                    min={1}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value) || 1,
                      }))
                    }
                    className="h-9.5 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cat-desc"
                  className="block text-xs font-medium text-foreground"
                >
                  Deskripsi Singkat
                </label>
                <Input
                  id="cat-desc"
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="ChatGPT Plus, Claude Pro, dll."
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground select-none">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      isActive: e.target.checked,
                    }))
                  }
                  className="size-4 rounded border-border accent-primary"
                />
                <span>Kategori Aktif</span>
              </label>

              {formError && (
                <p className="text-xs font-medium text-destructive">
                  {formError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border/60 bg-muted/30 px-6 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="h-9.5 rounded-xl px-4"
              >
                Batal
              </Button>
              <Button type="submit" className="h-9.5 rounded-xl px-5">
                {editingId ? "Simpan Perubahan" : "Simpan Kategori"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog (Clean Padded Footer) */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="rounded-2xl p-6 sm:max-w-sm">
          <DialogHeader className="pr-8">
            <DialogTitle>Hapus Kategori?</DialogTitle>
            <DialogDescription>
              Kategori <strong>{deleteTarget?.name}</strong> akan dihapus dari
              daftar tampilan sementara.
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
