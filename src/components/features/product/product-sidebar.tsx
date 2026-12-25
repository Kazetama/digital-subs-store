import {
  ArrowRight,
  Check,
  ChevronRight,
  ExternalLink,
  Headphones,
  ImageIcon,
  User,
} from "lucide-react";

import { RatingStars } from "@/components/common/rating-stars";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ORDER_STEPS } from "@/data/payment";
import { buildAdminWhatsAppSupportUrl } from "@/lib/whatsapp";
import type { StoreProduct, StoreSettingsPublic } from "@/types";

interface ProductSidebarProps {
  readonly product: StoreProduct;
  readonly settings: StoreSettingsPublic;
  readonly onOpenDescription: () => void;
  readonly onOpenReviews: () => void;
}

function computeRatingDistribution(product: StoreProduct) {
  const total = product.reviews.length;
  const stars = [5, 4, 3, 2, 1] as const;

  if (total === 0) {
    return stars.map((star) => ({
      star,
      pct: star === 5 ? 80 : star === 4 ? 20 : 0,
    }));
  }

  return stars.map((star) => {
    const count = product.reviews.filter(
      (r) => Math.round(r.rating) === star
    ).length;
    return {
      star,
      pct: Math.round((count / total) * 100),
    };
  });
}

export function ProductSidebar({
  product,
  settings,
  onOpenDescription,
  onOpenReviews,
}: ProductSidebarProps) {
  const ratingBars = computeRatingDistribution(product);
  const numericRating = Number.parseFloat(product.rating) || 5;

  return (
    <aside className="space-y-4 lg:col-span-4">
      {/* Mini App Card */}
      <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
        <CardContent className="p-4">
          <button
            type="button"
            onClick={onOpenDescription}
            className="group flex w-full cursor-pointer items-center gap-3 text-left"
          >
            <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/50 bg-muted">
              {product.thumbnailUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={product.thumbnailUrl}
                  alt={product.name}
                  className="size-full object-cover"
                />
              ) : (
                <ImageIcon className="pointer-events-none size-4 text-muted-foreground/45" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                {product.name}
              </p>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {product.fullDescription}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary group-hover:underline">
                Lihat selengkapnya
                <ChevronRight className="size-3" />
              </span>
            </div>
          </button>
        </CardContent>
      </Card>

      {/* Step-by-Step Instructions Card */}
      <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
        <CardContent className="space-y-2.5 p-4">
          {ORDER_STEPS.map((text, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl bg-muted/45 px-3 py-2.5"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-background text-[11px] font-semibold text-foreground">
                {idx + 1}
              </span>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          ))}
          <div className="flex items-start gap-3 rounded-xl bg-muted/45 px-3 py-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
              <Check className="size-3" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Klik tombol &ldquo;Pesan Sekarang&rdquo; untuk melihat QRIS &amp;
              kirim pesanan ke WhatsApp Admin.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Help Card */}
      <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
        <CardContent className="p-4">
          <a
            href={buildAdminWhatsAppSupportUrl(
              `Halo Admin ${settings.storeName}, saya butuh bantuan mengenai produk ${product.name}.`,
              settings.adminWhatsappNumber
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-muted text-foreground">
                <Headphones className="size-4.5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground group-hover:text-primary">
                  Butuh bantuan?
                </p>
                <p className="text-xs text-muted-foreground">
                  Chat langsung ke WhatsApp Admin
                </p>
              </div>
            </div>
            <ExternalLink className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
          </a>
        </CardContent>
      </Card>

      {/* Rating & Reviews Card */}
      <Card className="border-border/70 bg-card/85 backdrop-blur-sm">
        <CardContent className="space-y-4 p-4">
          <div className="flex items-start justify-between gap-4">
            {/* Left: Score */}
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-amber-500">
                  {product.rating}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  / 5.0
                </span>
              </div>
              <div className="mt-1">
                <RatingStars rating={numericRating} sizeClassName="size-3.5" />
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {product.reviews.length} ulasan &bull; {product.sold} terjual
              </p>
              <div className="mt-2 flex -space-x-1.5">
                {[1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="flex size-6 items-center justify-center rounded-full border-2 border-background bg-muted text-muted-foreground"
                  >
                    <User className="size-3" />
                  </span>
                ))}
                <span className="flex size-6 items-center justify-center rounded-full border-2 border-background bg-foreground text-[10px] font-bold text-background">
                  +{product.reviews.length}
                </span>
              </div>
            </div>

            {/* Right: Satisfaction & Bars */}
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold text-foreground">
                  {product.satisfaction}%
                </span>
                <span className="size-2 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[11px] text-muted-foreground">
                Tingkat kepuasan
              </span>
              <div className="mt-3 flex items-end gap-2.5 text-[10px] text-muted-foreground">
                {ratingBars.map((bar) => (
                  <div
                    key={bar.star}
                    className="flex flex-col items-center gap-1"
                  >
                    <span>{bar.star}</span>
                    <div className="flex h-10 w-1.5 items-end overflow-hidden rounded-full bg-muted">
                      <div
                        className="w-full rounded-full bg-amber-400"
                        style={{ height: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          {/* Recent Reviews */}
          <div className="space-y-3">
            {product.reviews.slice(0, 3).map((review) => (
              <div key={review.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      {review.author}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {review.date}
                    </span>
                  </div>
                  <RatingStars rating={review.rating} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {review.comment}
                </p>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenReviews}
            className="w-full rounded-full text-xs"
          >
            <span>Lihat semua ulasan</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
}
