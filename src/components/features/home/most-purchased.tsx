import Link from "next/link";
import { ImageIcon, Star } from "lucide-react";

import { SectionHeader } from "@/components/common/section-header";
import { cn } from "@/lib/utils";
import type { StoreProduct } from "@/types";

export function MostPurchased({
  products,
}: {
  readonly products: readonly StoreProduct[];
}) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="heading-paling-banyak-dibeli"
      className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6"
    >
      <SectionHeader
        id="heading-paling-banyak-dibeli"
        title="Paling Banyak Dibeli"
      />

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/produk/${product.slug ?? product.id}`}
            className="group relative flex h-[72px] w-full items-center gap-2 overflow-hidden rounded-xl border border-border/70 bg-card/85 px-2.5 text-left shadow-xs backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-[84px] sm:gap-3 sm:rounded-2xl sm:px-3.5"
          >
            {/* Faded Banner Background */}
            {product.bannerBgUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={product.bannerBgUrl}
                alt=""
                className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/5 object-cover opacity-35 [mask-image:linear-gradient(to_right,transparent,black)]"
              />
            ) : (
              <div className="pointer-events-none absolute inset-y-0 right-0 w-3/5 bg-muted/50 opacity-60 [mask-image:linear-gradient(to_right,transparent,black)]" />
            )}

            {/* Top-right Rank Ribbon (#1, #2, #3) */}
            {product.popularRank && (
              <span className="absolute top-0 right-0 z-10 rounded-bl-xl bg-amber-500 px-2 py-0.5 text-[10px] font-bold leading-tight text-white shadow-xs sm:px-2.5 sm:text-[11px]">
                #{product.popularRank}
              </span>
            )}

            {/* App Thumbnail Image */}
            <div className="relative z-10 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/40 bg-muted sm:size-12 sm:rounded-xl">
              {product.thumbnailUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={product.thumbnailUrl}
                  alt={product.name}
                  className="size-full object-cover"
                />
              ) : (
                <ImageIcon className="pointer-events-none size-3.5 text-muted-foreground/50 sm:size-4" />
              )}
            </div>

            {/* Product Name & Category */}
            <div className="relative z-10 min-w-0 flex-1 pr-0.5 sm:pr-2">
              <p className="truncate text-xs font-semibold text-foreground transition-colors group-hover:text-primary sm:text-sm">
                {product.name}
              </p>
              <p className="mt-0.5 truncate text-[10px] text-muted-foreground sm:text-xs">
                {product.categoryLabel}
              </p>
            </div>

            {/* Star Rating */}
            <div
              className={cn(
                "relative z-10 flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-foreground sm:gap-1 sm:text-xs",
                product.popularRank && "mt-3.5 sm:mt-4"
              )}
            >
              <Star className="size-3 fill-amber-400 text-amber-400 sm:size-3.5" />
              <span>{product.rating}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
