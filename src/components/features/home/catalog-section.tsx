"use client";

import * as React from "react";
import Link from "next/link";
import {
  Briefcase,
  Film,
  GraduationCap,
  ImageIcon,
  LayoutGrid,
  Minus,
  Music,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { SectionHeader } from "@/components/common/section-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { filterCatalogProducts, STORE_PRODUCTS } from "@/data/products";
import { cn } from "@/lib/utils";
import type { CatalogCategoryId } from "@/types";

interface CategoryTab {
  readonly id: CatalogCategoryId;
  readonly label: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

const CATEGORY_TABS: readonly CategoryTab[] = [
  { id: "semua", label: "Semua", icon: LayoutGrid },
  { id: "ai", label: "AI", icon: Sparkles },
  { id: "streaming", label: "Streaming & Entertainment", icon: Film },
  { id: "desain", label: "Desain & Editing", icon: Palette },
  { id: "musik", label: "Musik & Audio", icon: Music },
  { id: "office", label: "Productivity & Office", icon: Briefcase },
  { id: "edukasi", label: "Edukasi", icon: GraduationCap },
  { id: "vpn", label: "VPN & Keamanan", icon: ShieldCheck },
];

const INITIAL_VISIBLE_COUNT = 12;

interface CatalogSectionProps {
  readonly searchQuery?: string;
  readonly selectedCategory?: CatalogCategoryId;
  readonly onCategoryChange?: (category: CatalogCategoryId) => void;
}

export function CatalogSection({
  searchQuery = "",
  selectedCategory,
  onCategoryChange,
}: CatalogSectionProps) {
  const [internalCategory, setInternalCategory] =
    React.useState<CatalogCategoryId>("semua");
  const [showAll, setShowAll] = React.useState(false);

  const activeCategory = selectedCategory ?? internalCategory;

  const handleCategorySelect = (category: CatalogCategoryId) => {
    setInternalCategory(category);
    onCategoryChange?.(category);
    setShowAll(false);
  };

  const normalizedSearch = searchQuery.trim();

  const filteredProducts = React.useMemo(
    () => filterCatalogProducts(STORE_PRODUCTS, activeCategory, searchQuery),
    [activeCategory, searchQuery]
  );

  const visibleProducts = showAll
    ? filteredProducts
    : filteredProducts.slice(0, INITIAL_VISIBLE_COUNT);

  const hasMore = filteredProducts.length > INITIAL_VISIBLE_COUNT;

  return (
    <section
      id="katalog"
      aria-labelledby="heading-katalog-produk"
      className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6"
    >
      <SectionHeader
        id="heading-katalog-produk"
        title="Katalog Produk"
        action={
          normalizedSearch ? (
            <span className="text-xs text-muted-foreground">
              Menampilkan {filteredProducts.length} hasil untuk &ldquo;
              {searchQuery}&rdquo;
            </span>
          ) : undefined
        }
      />

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter kategori produk"
        className="mb-5 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleCategorySelect(tab.id)}
              className={cn(
                "inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-all sm:text-sm",
                isActive
                  ? "border-foreground bg-foreground text-background shadow-sm"
                  : "border-border/70 bg-card/85 text-muted-foreground hover:border-border hover:bg-muted/70 hover:text-foreground"
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/50 px-4 py-14 text-center">
          <p className="text-sm font-medium text-foreground">
            Aplikasi tidak ditemukan
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleCategorySelect("semua")}
            className="mt-4 rounded-full"
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 md:grid-cols-4 xl:grid-cols-6">
          {visibleProducts.map((product) => (
            <Link
              key={product.id}
              href={`/produk/${product.id}`}
              className="group relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-xl border border-border/70 bg-card/85 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:rounded-2xl"
            >
              {/* Full-card Skeleton Image Placeholder */}
              <Skeleton className="pointer-events-none absolute inset-0 rounded-none opacity-85" />

              {/* Top Category Badge */}
              <div className="relative z-10 p-2 sm:p-2.5">
                <span className="inline-block max-w-full truncate rounded-full bg-zinc-900/75 px-2 py-0.5 text-[9px] font-medium text-white backdrop-blur-xs sm:px-2.5 sm:text-[10px] dark:bg-zinc-950/80">
                  {product.categoryLabel}
                </span>
              </div>

              {/* Center Placeholder Icon */}
              <div className="relative z-10 flex flex-1 items-center justify-center">
                <div className="flex size-9 items-center justify-center rounded-xl bg-background/60 text-muted-foreground/60 backdrop-blur-xs transition-transform duration-200 group-hover:scale-105 sm:size-11">
                  <ImageIcon className="size-4 sm:size-5" />
                </div>
              </div>

              {/* Bottom Dark Gradient Overlay: Title + Short Description */}
              <div className="relative z-10 bg-gradient-to-t from-zinc-950/90 via-zinc-950/60 to-transparent px-2 pt-7 pb-2 sm:px-3 sm:pt-8 sm:pb-2.5">
                <p className="truncate text-[11px] font-bold leading-tight text-white sm:text-xs">
                  {product.name}
                </p>
                <p className="mt-0.5 truncate text-[9px] leading-snug text-white/80 sm:text-[10px]">
                  {product.shortDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Load More / Show Less Button */}
      {hasMore && (
        <div className="mt-7 flex justify-center">
          <Button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="h-10 rounded-full px-6 text-xs font-semibold uppercase tracking-wide shadow-md"
          >
            {showAll ? (
              <>
                <Minus className="size-3.5" />
                <span>Tampilkan Lebih Sedikit</span>
              </>
            ) : (
              <>
                <Plus className="size-3.5" />
                <span>Muat Lebih Banyak</span>
              </>
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
