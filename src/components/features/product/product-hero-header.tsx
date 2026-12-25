import Link from "next/link";
import { ArrowLeft, Clock, ImageIcon, ShieldCheck, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { StoreProduct, StoreSettingsPublic } from "@/types";

export function ProductHeroHeader({
  product,
  settings,
}: {
  readonly product: StoreProduct;
  readonly settings: StoreSettingsPublic;
}) {
  return (
    <div className="relative overflow-hidden border-b border-border/60 bg-muted/40">
      {product.bannerBgUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.bannerBgUrl}
            alt=""
            className="pointer-events-none absolute inset-0 size-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/60 via-background/70 to-background/90" />
        </>
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-muted/50 via-background/60 to-background/90" />
      )}

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* Tilted App Icon */}
          <div className="relative flex size-20 shrink-0 -rotate-3 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-card shadow-lg sm:size-24">
            {product.thumbnailUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={product.thumbnailUrl}
                alt={product.name}
                className="size-full object-cover"
              />
            ) : (
              <ImageIcon className="pointer-events-none size-7 text-muted-foreground/45" />
            )}
          </div>

          {/* Product Summary */}
          <div className="min-w-0 flex-1 space-y-2.5">
            <span className="inline-block rounded-full bg-foreground px-2.5 py-0.5 text-[11px] font-semibold text-background">
              {product.categoryLabel}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {product.shortDescription}
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Badge className="gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-500/20 dark:text-amber-300">
                <Zap className="size-3" />
                <span>Proses Cepat</span>
              </Badge>
              <Badge className="gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300">
                <ShieldCheck className="size-3" />
                <span>Transaksi Aman</span>
              </Badge>
              <Badge className="gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/15 px-3 py-1 text-[11px] font-medium text-sky-700 hover:bg-sky-500/20 dark:text-sky-300">
                <Clock className="size-3" />
                <span>CS Online {settings.csHours}</span>
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
