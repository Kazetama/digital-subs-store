import "server-only";

import { asc, desc, eq } from "drizzle-orm";
import { io } from "next/cache";

import { db } from "@/db";
import {
  banners,
  categories,
  customers,
  digitalStocks,
  orders,
  productPackages,
  products,
  reviews,
  vouchers,
} from "@/db/schema";
import { decryptSecret } from "@/lib/crypto";
import { formatDateTimeShort } from "@/lib/format";
import { getPublicStoreSettings } from "@/lib/server/storefront";
import type {
  AdminAllocatedStock,
  AdminBanner,
  AdminCategory,
  AdminCustomer,
  AdminDashboardOverviewData,
  AdminLowStockItem,
  AdminOrder,
  AdminProduct,
  AdminProductPackage,
  AdminProductStock,
  AdminReview,
  AdminStoreSettings,
  AdminVoucher,
} from "@/types";

function safeDecrypt(encrypted: string): string {
  try {
    return decryptSecret(encrypted);
  } catch {
    return "[Gagal dekripsi kredensial]";
  }
}

export async function getAdminStoreSettings(): Promise<AdminStoreSettings> {
  return getPublicStoreSettings();
}

export async function getAdminCategories(): Promise<readonly AdminCategory[]> {
  const [categoryRows, productRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
    db.select({ id: products.id, categoryId: products.categoryId }).from(products),
  ]);

  const countByCat = new Map<string, number>();
  for (const p of productRows) {
    countByCat.set(p.categoryId, (countByCat.get(p.categoryId) ?? 0) + 1);
  }

  return categoryRows.map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    iconKey: cat.iconKey,
    sortOrder: cat.sortOrder,
    isActive: cat.isActive,
    productCount: countByCat.get(cat.id) ?? 0,
  }));
}

export async function getAdminProducts(): Promise<readonly AdminProduct[]> {
  const [categoryRows, productRows, packageRows, stockRows] = await Promise.all([
    db.select().from(categories),
    db
      .select()
      .from(products)
      .orderBy(desc(products.isPopular), asc(products.popularRank), asc(products.name)),
    db
      .select()
      .from(productPackages)
      .orderBy(asc(productPackages.sortOrder), asc(productPackages.price)),
    db.select().from(digitalStocks).orderBy(desc(digitalStocks.createdAt)),
  ]);

  const catMap = new Map(categoryRows.map((c) => [c.id, c.name]));

  const stocksByPackage = new Map<string, AdminProductStock[]>();
  const availableCountByPackage = new Map<string, number>();

  for (const stk of stockRows) {
    const mapped: AdminProductStock = {
      id: stk.id,
      packageId: stk.packageId,
      orderId: stk.orderId,
      credential: safeDecrypt(stk.credentialEncrypted),
      notes: stk.notes,
      status: stk.status,
      createdAt: formatDateTimeShort(stk.createdAt),
    };
    const list = stocksByPackage.get(stk.packageId) ?? [];
    list.push(mapped);
    stocksByPackage.set(stk.packageId, list);

    if (stk.status === "available") {
      availableCountByPackage.set(
        stk.packageId,
        (availableCountByPackage.get(stk.packageId) ?? 0) + 1
      );
    }
  }

  const packagesByProduct = new Map<string, AdminProductPackage[]>();
  const stocksByProduct = new Map<string, AdminProductStock[]>();

  for (const pkg of packageRows) {
    const availCount = availableCountByPackage.get(pkg.id) ?? 0;
    const effectiveStock =
      pkg.fulfillmentMode === "manual_invite" ? pkg.manualStock : availCount;

    const mappedPkg: AdminProductPackage = {
      id: pkg.id,
      group: pkg.group,
      name: pkg.name,
      durationDays: pkg.durationDays,
      price: pkg.price,
      normalPrice: pkg.normalPrice,
      fulfillmentMode: pkg.fulfillmentMode,
      manualStock: pkg.manualStock,
      availableStockCount: availCount,
      effectiveStock,
      sortOrder: pkg.sortOrder,
      isActive: pkg.isActive,
    };

    const pList = packagesByProduct.get(pkg.productId) ?? [];
    pList.push(mappedPkg);
    packagesByProduct.set(pkg.productId, pList);

    const pkgStocks = stocksByPackage.get(pkg.id) ?? [];
    if (pkgStocks.length > 0) {
      const prodStocks = stocksByProduct.get(pkg.productId) ?? [];
      prodStocks.push(...pkgStocks);
      stocksByProduct.set(pkg.productId, prodStocks);
    }
  }

  return productRows.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    categoryId: p.categoryId,
    categoryName: catMap.get(p.categoryId) ?? "Lainnya",
    shortDescription: p.shortDescription,
    fullDescription: p.fullDescription,
    thumbnailUrl: p.thumbnailUrl,
    bannerBgUrl: p.bannerBgUrl,
    isPopular: p.isPopular,
    popularRank: p.popularRank,
    rating: Number.isInteger(p.rating) ? String(p.rating) : p.rating.toFixed(1),
    satisfaction: p.satisfaction,
    sold: p.soldCount,
    isActive: p.isActive,
    packages: packagesByProduct.get(p.id) ?? [],
    stocks: stocksByProduct.get(p.id) ?? [],
  }));
}

export async function getAdminOrders(): Promise<readonly AdminOrder[]> {
  const [orderRows, packageRows, customerRows, allocatedRows] =
    await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db
        .select({
          id: productPackages.id,
          fulfillmentMode: productPackages.fulfillmentMode,
        })
        .from(productPackages),
      db
        .select({
          id: customers.id,
          email: customers.email,
          successfulOrdersCount: customers.successfulOrdersCount,
        })
        .from(customers),
      db.select().from(digitalStocks),
    ]);

  const pkgModeMap = new Map(packageRows.map((p) => [p.id, p.fulfillmentMode]));
  const custOrdersByEmail = new Map(
    customerRows.map((c) => [c.email.toLowerCase(), c.successfulOrdersCount])
  );

  const stocksByOrderId = new Map<string, AdminAllocatedStock[]>();
  for (const stk of allocatedRows) {
    if (!stk.orderId) continue;
    const list = stocksByOrderId.get(stk.orderId) ?? [];
    list.push({
      id: stk.id,
      credential: safeDecrypt(stk.credentialEncrypted),
      notes: stk.notes,
      status: stk.status,
    });
    stocksByOrderId.set(stk.orderId, list);
  }

  return orderRows.map((o) => ({
    id: o.id,
    invoiceCode: o.invoiceCode,
    customerId: o.customerId,
    productId: o.productId,
    packageId: o.packageId,
    productName: o.productNameSnapshot,
    packageName: o.packageNameSnapshot,
    packageGroup: o.packageGroupSnapshot,
    categoryName: o.categoryNameSnapshot,
    fulfillmentMode:
      (o.packageId ? pkgModeMap.get(o.packageId) : undefined) ??
      "manual_invite",
    quantity: o.quantity,
    customerEmail: o.customerEmail,
    customerWhatsapp: o.customerWhatsapp,
    customerSuccessfulOrders:
      custOrdersByEmail.get(o.customerEmail.toLowerCase()) ?? 0,
    voucherCode: o.voucherCodeSnapshot,
    paymentMethod: o.paymentMethod,
    unitPrice: o.unitPrice,
    subtotal: o.subtotal,
    discount: o.discount,
    paymentFee: o.paymentFee,
    total: o.total,
    status: o.status,
    adminNotes: o.adminNotes,
    createdAt: formatDateTimeShort(o.createdAt),
    paidAt: o.paidAt ? formatDateTimeShort(o.paidAt) : null,
    completedAt: o.completedAt ? formatDateTimeShort(o.completedAt) : null,
    allocatedStocks: stocksByOrderId.get(o.id) ?? [],
  }));
}

export async function getAdminCustomers(): Promise<readonly AdminCustomer[]> {
  const [settings, rows] = await Promise.all([
    getPublicStoreSettings(),
    db
      .select()
      .from(customers)
      .orderBy(desc(customers.successfulOrdersCount), desc(customers.totalSpent)),
  ]);

  return rows.map((c) => ({
    id: c.id,
    email: c.email,
    whatsapp: c.whatsapp,
    name: c.name,
    successfulOrdersCount: c.successfulOrdersCount,
    totalSpent: c.totalSpent,
    lastOrderAt: c.lastOrderAt ? formatDateTimeShort(c.lastOrderAt) : null,
    notes: c.notes,
    isLoyal: c.successfulOrdersCount >= settings.loyaltyMinOrders,
  }));
}

export async function getAdminVouchers(): Promise<readonly AdminVoucher[]> {
  const rows = await db
    .select()
    .from(vouchers)
    .orderBy(desc(vouchers.isActive), asc(vouchers.code));

  return rows.map((v) => ({
    id: v.id,
    code: v.code,
    label: v.label,
    description: v.description,
    type: v.type,
    value: v.value,
    minSubtotal: v.minSubtotal,
    minCustomerOrders: v.minCustomerOrders,
    maxUses: v.maxUses,
    usedCount: v.usedCount,
    expiresAt: v.expiresAt ? v.expiresAt.toISOString().slice(0, 10) : null,
    isActive: v.isActive,
  }));
}

export async function getAdminBanners(): Promise<readonly AdminBanner[]> {
  const rows = await db
    .select()
    .from(banners)
    .orderBy(asc(banners.sortOrder), asc(banners.id));

  return rows.map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    imageUrl: b.imageUrl,
    linkUrl: b.linkUrl,
    accentClass: b.accentClass,
    sortOrder: b.sortOrder,
    isActive: b.isActive,
  }));
}

export async function getAdminReviews(): Promise<readonly AdminReview[]> {
  const rows = await db
    .select()
    .from(reviews)
    .orderBy(desc(reviews.createdAt));

  return rows.map((r) => ({
    id: r.id,
    productId: r.productId,
    productLabel: r.productLabel,
    authorName: r.authorName,
    authorInitial: r.authorInitial,
    rating: r.rating,
    comment: r.comment,
    isFeatured: r.isFeatured,
    isVisible: r.isVisible,
    createdAt: formatDateTimeShort(r.createdAt),
  }));
}

export async function getAdminDashboardOverview(): Promise<AdminDashboardOverviewData> {
  await io();
  const [
    settings,
    adminCats,
    adminProds,
    adminOrders,
    adminCusts,
    adminVchs,
    rawOrdersForRevenue,
  ] = await Promise.all([
    getPublicStoreSettings(),
    getAdminCategories(),
    getAdminProducts(),
    getAdminOrders(),
    getAdminCustomers(),
    getAdminVouchers(),
    db
      .select({
        total: orders.total,
        status: orders.status,
        completedAt: orders.completedAt,
        createdAt: orders.createdAt,
      })
      .from(orders),
  ]);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  let pendingOrdersCount = 0;
  let processingOrdersCount = 0;
  let completedOrdersCount = 0;
  let totalRevenue = 0;
  let todayRevenue = 0;

  for (const o of rawOrdersForRevenue) {
    if (o.status === "pending") pendingOrdersCount += 1;
    else if (o.status === "processing") processingOrdersCount += 1;
    else if (o.status === "completed") {
      completedOrdersCount += 1;
      totalRevenue += o.total;
      const refTime = (o.completedAt ?? o.createdAt).getTime();
      if (refTime >= todayMs) {
        todayRevenue += o.total;
      }
    }
  }

  const lowStockItems: AdminLowStockItem[] = [];
  for (const prod of adminProds) {
    if (!prod.isActive) continue;
    for (const pkg of prod.packages) {
      if (!pkg.isActive) continue;
      if (pkg.effectiveStock <= 2) {
        lowStockItems.push({
          productId: prod.id,
          productName: prod.name,
          packageId: pkg.id,
          packageName: pkg.name,
          group: pkg.group,
          fulfillmentMode: pkg.fulfillmentMode,
          stock: pkg.effectiveStock,
        });
      }
    }
  }
  lowStockItems.sort((a, b) => a.stock - b.stock);

  const pendingOrders = adminOrders
    .filter((o) => o.status === "pending" || o.status === "processing")
    .slice(0, 8);

  return {
    pendingOrdersCount,
    processingOrdersCount,
    completedOrdersCount,
    totalRevenue,
    todayRevenue,
    activeProductsCount: adminProds.filter((p) => p.isActive).length,
    totalProductsCount: adminProds.length,
    totalCategoriesCount: adminCats.length,
    totalCustomersCount: adminCusts.length,
    loyalCustomersCount: adminCusts.filter((c) => c.isLoyal).length,
    activeVouchersCount: adminVchs.filter((v) => v.isActive).length,
    missingMediaProductsCount: adminProds.filter(
      (p) => !p.thumbnailUrl || !p.bannerBgUrl
    ).length,
    qrisConfigured: Boolean(settings.qrisImageUrl.trim()),
    lowStockItems: lowStockItems.slice(0, 10),
    pendingOrders,
    recentOrders: adminOrders.slice(0, 6),
  };
}

export async function getAdminProductById(
  id: string
): Promise<AdminProduct | null> {
  const all = await getAdminProducts();
  return all.find((p) => p.id === id) ?? null;
}

export async function getAdminOrderById(id: string): Promise<AdminOrder | null> {
  const [exists] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!exists) return null;
  const all = await getAdminOrders();
  return all.find((o) => o.id === id) ?? null;
}
