"use client";

import * as React from "react";
import { ChevronDown, ImageIcon, Star } from "lucide-react";

import { ImageField } from "@/components/features/dashboard/image-field";
import { Input } from "@/components/ui/input";
import { slugify } from "@/lib/format";
import type { AdminCategory } from "@/types";

export interface ProductInfoState {
  readonly name: string;
  readonly slug: string;
  readonly categoryId: string;
  readonly shortDescription: string;
  readonly fullDescription: string;
  readonly thumbnailUrl: string;
  readonly bannerBgUrl: string;
  readonly isPopular: boolean;
  readonly popularRank: string;
  readonly rating: string;
  readonly satisfaction: number;
  readonly sold: number;
  readonly isActive: boolean;
}

interface ProductInfoTabProps {
  readonly isEditing: boolean;
  readonly categories: readonly AdminCategory[];
  readonly value: ProductInfoState;
  readonly onChange: (next: ProductInfoState) => void;
  readonly onClearError: () => void;
}

export function ProductInfoTab({
  isEditing,
  categories,
  value,
  onChange,
  onClearError,
}: ProductInfoTabProps) {
  const selectedCatName =
    categories.find((c) => c.id === value.categoryId)?.name ?? "Kategori";

  const update = (patch: Partial<ProductInfoState>) => {
    onChange({ ...value, ...patch });
    onClearError();
  };

  return (
    <div className="space-y-5">
      {/* Live Storefront Preview Strip */}
      <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Preview Tampilan di Halaman Pengguna (Sinkron Real-Time)
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
          {/* Preview Kartu Katalog (4:5) */}
          <div className="sm:col-span-4">
            <div className="relative mx-auto flex aspect-[4/5] w-36 flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
              {value.thumbnailUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={value.thumbnailUrl}
                  alt={value.name || "Preview"}
                  className="pointer-events-none absolute inset-0 size-full object-cover"
                />
              ) : (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-muted/60">
                  <ImageIcon className="size-6 text-muted-foreground/45" />
                </div>
              )}
              <div className="relative z-10 p-2">
                <span className="inline-block max-w-full truncate rounded-full bg-zinc-900/75 px-2 py-0.5 text-[9px] font-medium text-white backdrop-blur-xs">
                  {selectedCatName}
                </span>
              </div>
              <div className="relative z-10 bg-gradient-to-t from-zinc-950/90 via-zinc-950/60 to-transparent px-2.5 pt-7 pb-2">
                <p className="truncate text-[11px] font-bold text-white">
                  {value.name || "Nama Produk"}
                </p>
                <p className="mt-0.5 truncate text-[9px] text-white/80">
                  {value.shortDescription || "Deskripsi singkat produk..."}
                </p>
              </div>
            </div>
          </div>

          {/* Preview Kartu Paling Banyak Dibeli */}
          <div className="space-y-2 sm:col-span-8">
            <span className="block text-[11px] font-medium text-muted-foreground">
              Kartu Paling Banyak Dibeli &amp; Header Produk:
            </span>
            <div className="relative flex h-20 w-full items-center gap-3 overflow-hidden rounded-2xl border border-border/70 bg-card px-3.5 shadow-xs">
              {value.bannerBgUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={value.bannerBgUrl}
                  alt=""
                  className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/5 object-cover opacity-35 [mask-image:linear-gradient(to_right,transparent,black)]"
                />
              )}
              {value.isPopular && value.popularRank && (
                <span className="absolute top-0 right-0 z-10 rounded-bl-xl bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                  #{value.popularRank}
                </span>
              )}
              <div className="relative z-10 flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-muted">
                {value.thumbnailUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={value.thumbnailUrl}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <ImageIcon className="size-4 text-muted-foreground/50" />
                )}
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {value.name || "Nama Produk"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {selectedCatName} &bull; {value.sold} terjual &bull;{" "}
                  {value.satisfaction}% puas
                </p>
              </div>
              <div className="relative z-10 flex shrink-0 items-center gap-1 text-xs font-semibold">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                <span>{value.rating || "5.0"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Media Uploads */}
      <div className="grid grid-cols-1 gap-5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:grid-cols-12 sm:p-5">
        <div className="sm:col-span-5">
          <ImageField
            id="prod-thumb"
            label="Gambar Aplikasi (1:1)"
            hint="Tampil di kartu katalog, paket & ikon hero produk."
            value={value.thumbnailUrl}
            onChange={(url) => update({ thumbnailUrl: url })}
            aspect="square"
          />
        </div>
        <div className="sm:col-span-7">
          <ImageField
            id="prod-banner"
            label="Banner Latar Belakang (16:6)"
            hint="Background header halaman produk & kartu populer."
            value={value.bannerBgUrl}
            onChange={(url) => update({ bannerBgUrl: url })}
            aspect="banner"
          />
        </div>
      </div>

      {/* Core Fields */}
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
            value={value.name}
            onChange={(e) => {
              const nextName = e.target.value;
              update({
                name: nextName,
                ...(isEditing ? {} : { slug: slugify(nextName) }),
              });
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
            Slug URL (/produk/...)
          </label>
          <Input
            id="prod-slug"
            value={value.slug}
            onChange={(e) => update({ slug: e.target.value })}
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
              value={value.categoryId}
              onChange={(e) => update({ categoryId: e.target.value })}
              className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {categories.map((cat) => (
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
            Peringkat Populer (#1, #2, #3)
          </label>
          <Input
            id="prod-rank"
            type="number"
            min={1}
            max={20}
            disabled={!value.isPopular}
            value={value.popularRank}
            onChange={(e) => update({ popularRank: e.target.value })}
            placeholder="Kosongkan jika tanpa badge #"
            className="h-9.5 rounded-lg text-sm"
          />
        </div>
      </div>

      {/* Storefront Social Proof Metrics (Synced with User Product Page) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="prod-rating"
            className="block text-xs font-medium text-foreground"
          >
            Rating (1.0 - 5.0)
          </label>
          <Input
            id="prod-rating"
            type="number"
            step="0.1"
            min={1}
            max={5}
            value={value.rating}
            onChange={(e) => update({ rating: e.target.value })}
            className="h-9.5 rounded-lg text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="prod-satisfaction"
            className="block text-xs font-medium text-foreground"
          >
            Kepuasan (%)
          </label>
          <Input
            id="prod-satisfaction"
            type="number"
            min={0}
            max={100}
            value={value.satisfaction}
            onChange={(e) =>
              update({
                satisfaction: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
              })
            }
            className="h-9.5 rounded-lg text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="prod-sold"
            className="block text-xs font-medium text-foreground"
          >
            Terjual
          </label>
          <Input
            id="prod-sold"
            type="number"
            min={0}
            value={value.sold}
            onChange={(e) =>
              update({ sold: Math.max(0, Number(e.target.value) || 0) })
            }
            className="h-9.5 rounded-lg text-sm"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="prod-short"
          className="block text-xs font-medium text-foreground"
        >
          Deskripsi Singkat (Tampil di Katalog &amp; Hero Produk)
        </label>
        <Input
          id="prod-short"
          value={value.shortDescription}
          onChange={(e) => update({ shortDescription: e.target.value })}
          placeholder="Ringkasan singkat keunggulan layanan..."
          className="h-9.5 rounded-lg text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="prod-full"
          className="block text-xs font-medium text-foreground"
        >
          Deskripsi Lengkap (Tampil di Sidebar &amp; Modal Info Produk)
        </label>
        <textarea
          id="prod-full"
          rows={3}
          value={value.fullDescription}
          onChange={(e) => update({ fullDescription: e.target.value })}
          placeholder="Detail fitur, syarat garansi, dan info aktivasi..."
          className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground select-none">
          <input
            type="checkbox"
            checked={value.isPopular}
            onChange={(e) => update({ isPopular: e.target.checked })}
            className="size-4 rounded border-border accent-primary"
          />
          <span>Tampilkan di Paling Banyak Dibeli</span>
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground select-none">
          <input
            type="checkbox"
            checked={value.isActive}
            onChange={(e) => update({ isActive: e.target.checked })}
            className="size-4 rounded border-border accent-primary"
          />
          <span>Produk Aktif di Storefront</span>
        </label>
      </div>
    </div>
  );
}
