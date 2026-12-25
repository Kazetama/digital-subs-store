import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/common/page-shell";
import { ProductDetailSkeleton } from "@/components/features/product/product-detail-skeleton";
import { ProductDetailView } from "@/components/features/product/product-detail-view";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import {
  getProductMetadataBySlug,
  getStorefrontProductBySlug,
} from "@/lib/server/storefront";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const meta = await getProductMetadataBySlug(id);

  if (!meta) {
    return {
      title: "Produk Tidak Ditemukan",
    };
  }

  return {
    title: meta.name,
    description: meta.shortDescription,
  };
}

async function ProductContent({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getStorefrontProductBySlug(id);

  if (!data) {
    notFound();
  }

  return (
    <>
      <ProductDetailView
        product={data.product}
        settings={data.settings}
        availableVouchers={data.vouchers}
      />
      <Footer settings={data.settings} />
    </>
  );
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <PageShell>
      <Suspense fallback={<div className="h-18" />}>
        <Navbar />
      </Suspense>

      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </PageShell>
  );
}
