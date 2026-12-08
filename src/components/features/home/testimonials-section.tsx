"use client";

import * as React from "react";
import { ArrowUpRight, ShoppingBag, Star } from "lucide-react";

import { RatingStars } from "@/components/common/rating-stars";
import { SectionHeader } from "@/components/common/section-header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ALL_TESTIMONIALS,
  ROW_ONE_TESTIMONIALS,
  ROW_TWO_TESTIMONIALS,
  TESTIMONIAL_AVERAGE_RATING,
  TESTIMONIAL_TOTAL_COUNT,
} from "@/data/testimonials";
import { cn } from "@/lib/utils";
import type { Testimonial } from "@/types";

function TestimonialCard({
  item,
  className,
}: {
  readonly item: Testimonial;
  readonly className?: string;
}) {
  return (
    <article
      className={cn(
        "relative flex w-[280px] shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card/90 p-4 shadow-xs backdrop-blur-sm transition-all duration-300 ease-out hover:z-20 hover:-translate-y-2 hover:scale-[1.02] hover:border-foreground/20 hover:shadow-lg sm:w-[310px]",
        className
      )}
    >
      {/* Decorative quote watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-3 select-none font-serif text-7xl leading-none text-foreground/[0.06] dark:text-foreground/[0.08]"
      >
        &rdquo;
      </span>

      {/* Top Row: Product + Stars */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <ShoppingBag className="size-3 shrink-0" />
          <span className="truncate">{item.product}</span>
        </div>

        <div className="shrink-0">
          <RatingStars rating={item.rating} />
          <p className="mt-0.5 text-right text-[10px] font-semibold text-muted-foreground">
            {item.rating.toFixed(1)}
          </p>
        </div>
      </div>

      {/* Quote Text */}
      <p className="relative z-10 my-3.5 min-h-[42px] text-xs leading-relaxed text-foreground/90">
        &ldquo;{item.comment}&rdquo;
      </p>

      {/* Bottom Row: Author + Timestamp */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
            {item.initial}
          </span>
          <span className="truncate text-xs font-semibold text-foreground">
            {item.author}
          </span>
        </div>
        <span className="shrink-0 text-[10px] text-muted-foreground">
          {item.date}
        </span>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const [showAllModal, setShowAllModal] = React.useState(false);
  const [ratingFilter, setRatingFilter] = React.useState<"all" | 5 | 4>("all");

  const filteredTestimonials = React.useMemo(() => {
    if (ratingFilter === "all") return ALL_TESTIMONIALS;
    return ALL_TESTIMONIALS.filter(
      (item) => Math.round(item.rating) === ratingFilter
    );
  }, [ratingFilter]);

  return (
    <section
      id="testimoni"
      aria-labelledby="heading-kata-pelanggan"
      className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6"
    >
      <SectionHeader
        id="heading-kata-pelanggan"
        title="Kata Pelanggan Setia"
        action={
          <div className="flex items-center gap-2">
            <div className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-card/85 px-3.5 text-xs font-semibold text-foreground shadow-xs backdrop-blur-sm">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span>{TESTIMONIAL_AVERAGE_RATING}</span>
              <span className="font-normal text-muted-foreground">
                ({TESTIMONIAL_TOTAL_COUNT})
              </span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowAllModal(true)}
              className="h-9 rounded-full border-border/70 bg-card/85 px-3.5 text-xs font-medium shadow-xs backdrop-blur-sm"
            >
              <span>Lihat Semua</span>
              <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
        }
      />

      {/* 2-Row Smooth Marquee Container */}
      <div className="space-y-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
        {/* Row 1: Scroll Right */}
        <div className="marquee-group flex overflow-hidden py-2.5">
          <div className="animate-marquee-right flex w-max shrink-0 gap-3.5 pr-3.5">
            {[...ROW_ONE_TESTIMONIALS, ...ROW_ONE_TESTIMONIALS].map(
              (item, idx) => (
                <TestimonialCard key={`${item.id}-${idx}`} item={item} />
              )
            )}
          </div>
        </div>

        {/* Row 2: Scroll Left */}
        <div className="marquee-group flex overflow-hidden py-2.5">
          <div className="animate-marquee-left flex w-max shrink-0 gap-3.5 pr-3.5">
            {[...ROW_TWO_TESTIMONIALS, ...ROW_TWO_TESTIMONIALS].map(
              (item, idx) => (
                <TestimonialCard key={`${item.id}-${idx}`} item={item} />
              )
            )}
          </div>
        </div>
      </div>

      {/* Modal: Semua Ulasan Pelanggan */}
      <Dialog open={showAllModal} onOpenChange={setShowAllModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Kata Pelanggan Setia subapps</DialogTitle>
            <DialogDescription>
              Rating rata-rata {TESTIMONIAL_AVERAGE_RATING} dari{" "}
              {TESTIMONIAL_TOTAL_COUNT} ulasan pelanggan terverifikasi.
            </DialogDescription>
          </DialogHeader>

          {/* Rating Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={ratingFilter === "all" ? "default" : "outline"}
              size="xs"
              onClick={() => setRatingFilter("all")}
              className="rounded-full px-3"
            >
              Semua ({ALL_TESTIMONIALS.length})
            </Button>
            <Button
              type="button"
              variant={ratingFilter === 5 ? "default" : "outline"}
              size="xs"
              onClick={() => setRatingFilter(5)}
              className="rounded-full px-3"
            >
              <Star className="size-3 fill-amber-400 text-amber-400" />
              <span>5 Bintang</span>
            </Button>
            <Button
              type="button"
              variant={ratingFilter === 4 ? "default" : "outline"}
              size="xs"
              onClick={() => setRatingFilter(4)}
              className="rounded-full px-3"
            >
              <Star className="size-3 fill-amber-400 text-amber-400" />
              <span>4 Bintang</span>
            </Button>
          </div>

          <div className="grid max-h-[65vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
            {filteredTestimonials.map((item) => (
              <TestimonialCard
                key={item.id}
                item={item}
                className="w-full sm:w-full"
              />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
