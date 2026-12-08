"use client";

import * as React from "react";

import { CatalogSection } from "@/components/features/home/catalog-section";
import { HeroBanner } from "@/components/features/home/hero-banner";
import { MostPurchased } from "@/components/features/home/most-purchased";
import { TestimonialsSection } from "@/components/features/home/testimonials-section";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export function HomeStorefront() {
  const [searchQuery, setSearchQuery] = React.useState("");

  return (
    <>
      <Navbar onSearchChange={setSearchQuery} />

      <main className="relative z-10 flex-1">
        <HeroBanner />
        <MostPurchased />
        <CatalogSection searchQuery={searchQuery} />
        <TestimonialsSection />
      </main>

      <Footer />
    </>
  );
}
