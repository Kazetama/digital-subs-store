"use client";

import * as React from "react";

import { CatalogSection } from "@/components/features/home/catalog-section";
import { HeroBanner } from "@/components/features/home/hero-banner";
import { MostPurchased } from "@/components/features/home/most-purchased";
import { TestimonialsSection } from "@/components/features/home/testimonials-section";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import type {
  BannerSlide,
  StoreCategory,
  StoreProduct,
  StoreSettingsPublic,
  Testimonial,
} from "@/types";

interface HomeStorefrontProps {
  readonly settings: StoreSettingsPublic;
  readonly banners: readonly BannerSlide[];
  readonly categories: readonly StoreCategory[];
  readonly products: readonly StoreProduct[];
  readonly popularProducts: readonly StoreProduct[];
  readonly testimonials: readonly Testimonial[];
  readonly averageRating: string;
  readonly totalReviews: number;
}

export function HomeStorefront({
  settings,
  banners,
  categories,
  products,
  popularProducts,
  testimonials,
  averageRating,
  totalReviews,
}: HomeStorefrontProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  return (
    <>
      <Navbar onSearchChange={setSearchQuery} />

      <main className="relative z-10 flex-1">
        <HeroBanner slides={banners} />
        <MostPurchased products={popularProducts} />
        <CatalogSection
          products={products}
          categories={categories}
          searchQuery={searchQuery}
        />
        <TestimonialsSection
          testimonials={testimonials}
          averageRating={averageRating}
          totalCount={totalReviews}
        />
      </main>

      <Footer settings={settings} />
    </>
  );
}
