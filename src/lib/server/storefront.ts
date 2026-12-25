import "server-only";

import { asc, desc, eq, sql } from "drizzle-orm";
import { io } from "next/cache";

import { ADMIN_WHATSAPP_DISPLAY, ADMIN_WHATSAPP_NUMBER } from "@/data/payment";
import { db } from "@/db";
import {
  banners,
  categories,
  digitalStocks,
  orders,
  productPackages,
  products,
  reviews,
  storeSettings,
  vouchers,
} from "@/db/schema";
import {
  formatDateShort,
  formatDateTimeShort,
  mapOrderStatusToLabel,
  maskInvoiceCode,
  maskPhoneNumber,
} from "@/lib/format";
import type {
  BannerSlide,
  ProductPackage,
  ProductReview,
  PromoVoucher,
  StoreCategory,
  StoreProduct,
  StoreSettingsPublic,
  Testimonial,
  TransactionRecord,
} from "@/types";

const DEFAULT_SETTINGS: StoreSettingsPublic = {
  storeName: "subapps",
  tagline: "Toko Aplikasi Langganan Premium",
  adminWhatsappNumber: ADMIN_WHATSAPP_NUMBER,
  adminWhatsappDisplay: ADMIN_WHATSAPP_DISPLAY,
  qrisImageUrl: "",
  csHours: "08:00 - 21:00 WIB",
  loyaltyMinOrders: 3,
  loyaltyDiscountPercent: 5,
};

export async function getPublicStoreSettings(): Promise<StoreSettingsPublic> {
  const [row] = await db
    .select()
    .from(storeSettings)
    .where(eq(storeSettings.id, "default"))
    .limit(1);

  if (!row) {
    return DEFAULT_SETTINGS;
  }

  return {
    storeName: row.storeName,
    tagline: row.tagline,
    adminWhatsappNumber: row.adminWhatsappNumber,
    adminWhatsappDisplay: row.adminWhatsappDisplay,
    qrisImageUrl: row.qrisImageUrl,
    csHours: row.csHours,
    loyaltyMinOrders: row.loyaltyMinOrders,
    loyaltyDiscountPercent: row.loyaltyDiscountPercent,
  };
}

function buildAvailableStockMap(
  rows: readonly { readonly packageId: string; readonly count: number }[]
): Map<string, number> {
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.packageId, Number(row.count));
  }
  return map;
}

export async function getStorefrontHomeData(): Promise<{
  readonly settings: StoreSettingsPublic;
  readonly banners: readonly BannerSlide[];
  readonly categories: readonly StoreCategory[];
  readonly products: readonly StoreProduct[];
  readonly popularProducts: readonly StoreProduct[];
  readonly testimonials: readonly Testimonial[];
  readonly averageRating: string;
  readonly totalReviews: number;
}> {
  const [
    settings,
    bannerRows,
    categoryRows,
    productRows,
    packageRows,
    stockCountRows,
    reviewRows,
  ] = await Promise.all([
    getPublicStoreSettings(),
    db
      .select()
      .from(banners)
      .where(eq(banners.isActive, true))
      .orderBy(asc(banners.sortOrder)),
    db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder)),
    db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(desc(products.isPopular), asc(products.popularRank), asc(products.name)),
    db
      .select()
      .from(productPackages)
      .where(eq(productPackages.isActive, true))
      .orderBy(asc(productPackages.sortOrder), asc(productPackages.price)),
    db
      .select({
        packageId: digitalStocks.packageId,
        count: sql<number>`count(*)`,
      })
      .from(digitalStocks)
      .where(eq(digitalStocks.status, "available"))
      .groupBy(digitalStocks.packageId),
    db
      .select()
      .from(reviews)
      .where(eq(reviews.isVisible, true))
      .orderBy(desc(reviews.createdAt)),
  ]);

  const categoryMap = new Map(categoryRows.map((c) => [c.id, c]));
  const availableStockMap = buildAvailableStockMap(stockCountRows);

  const packagesByProduct = new Map<string, ProductPackage[]>();
  for (const pkg of packageRows) {
    const computedStock =
      pkg.fulfillmentMode === "manual_invite"
        ? pkg.manualStock
        : (availableStockMap.get(pkg.id) ?? 0);

    const list = packagesByProduct.get(pkg.productId) ?? [];
    list.push({
      id: pkg.id,
      group: pkg.group,
      name: pkg.name,
      durationDays: pkg.durationDays,
      price: pkg.price,
      normalPrice: pkg.normalPrice,
      fulfillmentMode: pkg.fulfillmentMode,
      stock: computedStock,
    });
    packagesByProduct.set(pkg.productId, list);
  }

  const mappedProducts: StoreProduct[] = productRows
    .filter((p) => categoryMap.has(p.categoryId))
    .map((p) => {
      const cat = categoryMap.get(p.categoryId);
      return {
        id: p.slug,
        slug: p.slug,
        name: p.name,
        categoryId: p.categoryId,
        categoryLabel: cat?.name ?? "Lainnya",
        shortDescription: p.shortDescription,
        fullDescription: p.fullDescription,
        thumbnailUrl: p.thumbnailUrl,
        bannerBgUrl: p.bannerBgUrl,
        rating: Number.isInteger(p.rating)
          ? String(p.rating)
          : p.rating.toFixed(1),
        satisfaction: p.satisfaction,
        sold: p.soldCount,
        popularRank: p.popularRank,
        isPopular: p.isPopular,
        packages: packagesByProduct.get(p.id) ?? [],
        reviews: [],
      };
    });

  const popularProducts = mappedProducts
    .filter((p) => p.isPopular)
    .sort((a, b) => (a.popularRank ?? 99) - (b.popularRank ?? 99));

  const featuredReviews = reviewRows.filter((r) => r.isFeatured);
  const testimonialSource =
    featuredReviews.length > 0 ? featuredReviews : reviewRows;

  const testimonials: Testimonial[] = testimonialSource.map((r) => ({
    id: r.id,
    product: r.productLabel,
    rating: r.rating,
    comment: r.comment,
    author: r.authorName,
    initial: r.authorInitial,
    date: formatDateTimeShort(r.createdAt),
  }));

  const avgNum =
    reviewRows.length > 0
      ? reviewRows.reduce((acc, r) => acc + r.rating, 0) / reviewRows.length
      : 4.9;

  return {
    settings,
    banners: bannerRows.map((b) => ({
      id: b.id,
      label: b.title,
      subtitle: b.subtitle,
      imageUrl: b.imageUrl,
      linkUrl: b.linkUrl,
      accentClass:
        b.accentClass || "from-violet-500/12 via-indigo-500/5 to-transparent",
    })),
    categories: categoryRows.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      iconKey: c.iconKey,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
    })),
    products: mappedProducts,
    popularProducts,
    testimonials,
    averageRating: avgNum.toFixed(1),
    totalReviews: reviewRows.length,
  };
}

export async function getProductMetadataBySlug(slug: string): Promise<{
  readonly name: string;
  readonly shortDescription: string;
} | null> {
  const [row] = await db
    .select({
      name: products.name,
      shortDescription: products.shortDescription,
      isActive: products.isActive,
    })
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (!row || !row.isActive) {
    return null;
  }

  return {
    name: row.name,
    shortDescription: row.shortDescription,
  };
}

export async function getStorefrontProductBySlug(slug: string): Promise<{
  readonly product: StoreProduct;
  readonly settings: StoreSettingsPublic;
  readonly vouchers: readonly PromoVoucher[];
} | null> {
  const [productRow] = await db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .limit(1);

  if (!productRow || !productRow.isActive) {
    return null;
  }

  const [
    settings,
    [categoryRow],
    packageRows,
    stockCountRows,
    productReviewRows,
    fallbackReviewRows,
    voucherRows,
  ] = await Promise.all([
    getPublicStoreSettings(),
    db
      .select()
      .from(categories)
      .where(eq(categories.id, productRow.categoryId))
      .limit(1),
    db
      .select()
      .from(productPackages)
      .where(eq(productPackages.productId, productRow.id))
      .orderBy(asc(productPackages.sortOrder), asc(productPackages.price)),
    db
      .select({
        packageId: digitalStocks.packageId,
        count: sql<number>`count(*)`,
      })
      .from(digitalStocks)
      .where(eq(digitalStocks.status, "available"))
      .groupBy(digitalStocks.packageId),
    db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, productRow.id))
      .orderBy(desc(reviews.createdAt)),
    db
      .select()
      .from(reviews)
      .where(eq(reviews.isVisible, true))
      .orderBy(desc(reviews.createdAt))
      .limit(6),
    db
      .select()
      .from(vouchers)
      .where(eq(vouchers.isActive, true))
      .orderBy(asc(vouchers.minCustomerOrders), asc(vouchers.code)),
  ]);

  const availableStockMap = buildAvailableStockMap(stockCountRows);
  const activePackages: ProductPackage[] = packageRows
    .filter((p) => p.isActive)
    .map((pkg) => ({
      id: pkg.id,
      group: pkg.group,
      name: pkg.name,
      durationDays: pkg.durationDays,
      price: pkg.price,
      normalPrice: pkg.normalPrice,
      fulfillmentMode: pkg.fulfillmentMode,
      stock:
        pkg.fulfillmentMode === "manual_invite"
          ? pkg.manualStock
          : (availableStockMap.get(pkg.id) ?? 0),
    }));

  const visibleProductReviews = productReviewRows.filter((r) => r.isVisible);
  const chosenReviews =
    visibleProductReviews.length > 0 ? visibleProductReviews : fallbackReviewRows;

  const mappedReviews: ProductReview[] = chosenReviews.map((r) => ({
    id: r.id,
    author: r.authorName,
    date: formatDateShort(r.createdAt),
    rating: r.rating,
    comment: r.comment,
  }));

  await io();
  const now = Date.now();
  const activeVouchers: PromoVoucher[] = voucherRows
    .filter((v) => {
      if (v.expiresAt && v.expiresAt.getTime() < now) return false;
      if (v.maxUses !== null && v.usedCount >= v.maxUses) return false;
      return true;
    })
    .map((v) => ({
      code: v.code,
      label: v.label,
      description: v.description,
      type: v.type,
      value: v.value,
      minSubtotal: v.minSubtotal,
      minCustomerOrders: v.minCustomerOrders,
    }));

  return {
    product: {
      id: productRow.slug,
      slug: productRow.slug,
      name: productRow.name,
      categoryId: productRow.categoryId,
      categoryLabel: categoryRow?.name ?? "Lainnya",
      shortDescription: productRow.shortDescription,
      fullDescription: productRow.fullDescription,
      thumbnailUrl: productRow.thumbnailUrl,
      bannerBgUrl: productRow.bannerBgUrl,
      rating: Number.isInteger(productRow.rating)
        ? String(productRow.rating)
        : productRow.rating.toFixed(1),
      satisfaction: productRow.satisfaction,
      sold: productRow.soldCount,
      popularRank: productRow.popularRank,
      isPopular: productRow.isPopular,
      packages: activePackages,
      reviews: mappedReviews,
    },
    settings,
    vouchers: activeVouchers,
  };
}

export async function getRecentPublicTransactions(
  limit = 10
): Promise<readonly TransactionRecord[]> {
  const rows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(limit);

  return rows.map((row) => ({
    id: row.id,
    maskedInvoice: maskInvoiceCode(row.invoiceCode),
    date: formatDateTimeShort(row.createdAt),
    category: row.categoryNameSnapshot,
    product: row.packageNameSnapshot,
    packageName: row.packageNameSnapshot,
    quantity: row.quantity,
    phoneMasked: maskPhoneNumber(row.customerWhatsapp),
    paymentMethod: row.paymentMethod,
    price: row.total,
    status: mapOrderStatusToLabel(row.status),
    statusCode: row.status,
  }));
}

export async function trackOrderByExactInvoice(
  invoiceInput: string
): Promise<TransactionRecord | null> {
  const normalized = invoiceInput.trim().toUpperCase();
  if (normalized.length < 6) {
    return null;
  }

  const [row] = await db
    .select()
    .from(orders)
    .where(eq(orders.invoiceCode, normalized))
    .limit(1);

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    fullInvoice: row.invoiceCode,
    maskedInvoice: maskInvoiceCode(row.invoiceCode),
    date: formatDateTimeShort(row.createdAt),
    category: row.categoryNameSnapshot,
    product: row.productNameSnapshot,
    packageName: row.packageNameSnapshot,
    quantity: row.quantity,
    phoneMasked: maskPhoneNumber(row.customerWhatsapp),
    paymentMethod: row.paymentMethod,
    price: row.total,
    status: mapOrderStatusToLabel(row.status),
    statusCode: row.status,
  };
}
