"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ImageIcon, Pause, Play } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HERO_AUTOPLAY_INTERVAL_MS } from "@/data/banners";
import { cn } from "@/lib/utils";
import type { BannerSlide } from "@/types";

export function HeroBanner({
  slides,
}: {
  readonly slides: readonly BannerSlide[];
}) {
  const [current, setCurrent] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const totalSlides = slides.length;
  const safeCurrent = totalSlides > 0 ? current % totalSlides : 0;

  const goToNext = React.useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrent((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = React.useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrent((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  React.useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const timer = window.setInterval(goToNext, HERO_AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, goToNext, totalSlides]);

  if (totalSlides === 0) {
    return null;
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goToNext();
      else goToPrev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Banner Promo subapps"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative mx-auto w-full max-w-6xl px-4 pt-6 pb-8 outline-none sm:px-6 sm:pt-8"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/85 shadow-lg backdrop-blur-sm sm:rounded-3xl"
      >
        <div
          className="flex transition-transform duration-500 ease-out will-change-transform"
          style={{ transform: `translateX(-${safeCurrent * 100}%)` }}
        >
          {slides.map((slide, idx) => {
            const hasImage = Boolean(slide.imageUrl?.trim());
            const slideContent = (
              <div
                aria-hidden={safeCurrent !== idx}
                className="relative h-[220px] w-full shrink-0 overflow-hidden sm:h-[300px] md:h-[360px] lg:h-[400px]"
              >
                {hasImage ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.imageUrl}
                      alt={slide.label}
                      className="size-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/35 to-transparent px-6 pt-14 pb-12 sm:px-10">
                      <p className="text-base font-bold text-white sm:text-2xl">
                        {slide.label}
                      </p>
                      {slide.subtitle && (
                        <p className="mt-1 text-xs text-white/85 sm:text-sm">
                          {slide.subtitle}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className={cn(
                        "pointer-events-none absolute inset-0 bg-gradient-to-br",
                        slide.accentClass
                      )}
                    />
                    <div className="relative flex h-full w-full items-center justify-between gap-6 p-5 sm:p-8 md:p-12">
                      <div className="flex max-w-md flex-1 flex-col justify-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                          >
                            <ImageIcon className="size-3 text-muted-foreground" />
                            <span>{slide.label}</span>
                          </Badge>
                        </div>

                        <Skeleton className="h-7 w-40 rounded-lg sm:h-10 sm:w-64 md:h-12 md:w-72" />
                        <Skeleton className="h-3.5 w-48 rounded-md sm:h-4 sm:w-60" />
                        <Skeleton className="hidden h-3.5 w-36 rounded-md sm:block" />

                        <div className="mt-1 flex items-center gap-2.5">
                          <Skeleton className="h-8 w-28 rounded-full sm:h-9 sm:w-32" />
                          <Skeleton className="h-8 w-20 rounded-full sm:h-9 sm:w-24" />
                        </div>
                      </div>

                      <div className="hidden w-[340px] shrink-0 grid-cols-4 gap-3 md:grid lg:w-[420px]">
                        {Array.from({ length: 8 }).map((_, boxIdx) => (
                          <div
                            key={boxIdx}
                            className="flex flex-col items-center gap-2 rounded-xl border border-border/40 bg-background/50 p-2.5"
                          >
                            <Skeleton className="size-10 rounded-lg lg:size-12" />
                            <Skeleton className="h-2.5 w-12 rounded" />
                          </div>
                        ))}
                      </div>

                      <div className="hidden h-60 w-44 shrink-0 flex-col justify-between rounded-2xl border border-border/40 bg-background/55 p-4 lg:flex">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-24 w-full rounded-xl" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3 w-full rounded" />
                          <Skeleton className="h-3 w-2/3 rounded" />
                        </div>
                      </div>
                    </div>

                    {slide.subtitle && (
                      <div className="pointer-events-none absolute right-4 bottom-3 hidden items-center gap-1.5 rounded-full bg-background/70 px-2.5 py-1 text-[11px] text-muted-foreground backdrop-blur-sm sm:flex">
                        <span>{slide.subtitle}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            );

            return slide.linkUrl ? (
              <Link
                key={slide.id}
                href={slide.linkUrl}
                className="w-full shrink-0"
              >
                {slideContent}
              </Link>
            ) : (
              <div key={slide.id} className="w-full shrink-0">
                {slideContent}
              </div>
            );
          })}
        </div>

        {totalSlides > 1 && (
          <>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={goToPrev}
              aria-label="Slide sebelumnya"
              className="absolute top-1/2 left-3 z-10 size-8 -translate-y-1/2 rounded-full bg-background/80 shadow-md backdrop-blur-sm transition-opacity focus-visible:opacity-100 sm:size-9 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft className="size-4.5" />
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={goToNext}
              aria-label="Slide berikutnya"
              className="absolute top-1/2 right-3 z-10 size-8 -translate-y-1/2 rounded-full bg-background/80 shadow-md backdrop-blur-sm transition-opacity focus-visible:opacity-100 sm:size-9 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight className="size-4.5" />
            </Button>

            <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border/50 bg-background/80 px-3 py-1.5 shadow-sm backdrop-blur-md">
              <div
                className="flex items-center gap-1.5"
                role="tablist"
                aria-label="Pilih slide banner"
              >
                {slides.map((slide, idx) => {
                  const active = safeCurrent === idx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Tampilkan ${slide.label}`}
                      onClick={() => setCurrent(idx)}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-all duration-300",
                        active
                          ? "w-6 bg-primary"
                          : "w-2 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                      )}
                    />
                  );
                })}
              </div>

              <span className="h-3 w-px bg-border" />

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={
                  isPaused ? "Lanjutkan slide otomatis" : "Jeda slide otomatis"
                }
                className="flex size-5 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
              >
                {isPaused ? (
                  <Play className="size-3 fill-current" />
                ) : (
                  <Pause className="size-3 fill-current" />
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
