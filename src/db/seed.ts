import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

import { BANNER_SLIDES } from "../data/banners";
import {
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_PRODUCTS,
} from "../data/dashboard";
import {
  ADMIN_WHATSAPP_DISPLAY,
  ADMIN_WHATSAPP_NUMBER,
  PROMO_VOUCHERS,
} from "../data/payment";
import { STORE_PRODUCTS } from "../data/products";
import { ALL_TESTIMONIALS } from "../data/testimonials";
import { RECENT_TRANSACTIONS } from "../data/transactions";
import { encryptSecret } from "../lib/crypto";
import { getDb, getLibsqlClient, resolveDatabaseConfig } from "./client";
import {
  banners,
  categories,
  customers,
  digitalStocks,
  orders,
  productPackages,
  products,
  reviews,
  storeSettings,
  vouchers,
  type FulfillmentModeDb,
} from "./schema";

const CATEGORY_ICON_MAP: Record<string, string> = {
  ai: "sparkles",
  streaming: "film",
  desain: "palette",
  musik: "music",
  office: "briefcase",
  edukasi: "graduation-cap",
  vpn: "shield-check",
};

function inferDurationDays(packageName: string): number {
  const lower = packageName.toLowerCase();
  if (lower.includes("1 tahun")) return 365;
  if (lower.includes("6 bulan")) return 180;
  if (lower.includes("3 bulan")) return 90;
  return 30;
}

function inferFulfillmentMode(packageName: string, group: string): FulfillmentModeDb {
  const lower = packageName.toLowerCase();
  if (lower.includes("invite") || group === "Family") {
    return "manual_invite";
  }
  return "credential_pool";
}

function matchProductIdByLabel(label: string): string | null {
  const normalized = label.trim().toLowerCase();
  const matched = STORE_PRODUCTS.find(
    (p) =>
      p.name.toLowerCase().includes(normalized) ||
      normalized.includes(p.name.toLowerCase()) ||
      p.id.replace(/-/g, " ") === normalized
  );
  return matched?.id ?? null;
}

async function seed() {
  const config = resolveDatabaseConfig();
  console.log(`[seed] Connecting to: ${config.url}`);

  const db = getDb();

  // 1. Store Settings (singleton)
  await db
    .insert(storeSettings)
    .values({
      id: "default",
      storeName: "subapps",
      tagline: "Toko Aplikasi Langganan Premium",
      adminWhatsappNumber: ADMIN_WHATSAPP_NUMBER,
      adminWhatsappDisplay: ADMIN_WHATSAPP_DISPLAY,
      qrisImageUrl: "",
      csHours: "08:00 - 21:00 WIB",
      loyaltyMinOrders: 3,
      loyaltyDiscountPercent: 5,
    })
    .onConflictDoNothing();

  // 3. Categories
  for (const cat of INITIAL_ADMIN_CATEGORIES) {
    await db
      .insert(categories)
      .values({
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        iconKey: CATEGORY_ICON_MAP[cat.id] ?? "grid",
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
      })
      .onConflictDoNothing();
  }

  // 4. Products & Packages
  for (const product of STORE_PRODUCTS) {
    await db
      .insert(products)
      .values({
        id: product.id,
        slug: product.id,
        categoryId: product.categoryId,
        name: product.name,
        shortDescription: product.shortDescription,
        fullDescription: product.fullDescription,
        thumbnailUrl: product.thumbnailUrl ?? "",
        bannerBgUrl: product.bannerBgUrl ?? "",
        isPopular: Boolean(product.isPopular),
        popularRank: product.popularRank ?? null,
        rating: Number.parseFloat(product.rating) || 5.0,
        satisfaction: product.satisfaction,
        soldCount: product.sold,
        isActive: true,
      })
      .onConflictDoNothing();

    for (const [idx, pkg] of product.packages.entries()) {
      await db
        .insert(productPackages)
        .values({
          id: pkg.id,
          productId: product.id,
          group: pkg.group,
          name: pkg.name,
          durationDays: inferDurationDays(pkg.name),
          price: pkg.price,
          normalPrice: pkg.normalPrice,
          fulfillmentMode: inferFulfillmentMode(pkg.name, pkg.group),
          manualStock: pkg.stock,
          sortOrder: idx + 1,
          isActive: true,
        })
        .onConflictDoNothing();
    }
  }

  // 5. Encrypted Digital Stocks
  let seededStocks = 0;
  for (const adminProd of INITIAL_ADMIN_PRODUCTS) {
    for (const stock of adminProd.stocks) {
      await db
        .insert(digitalStocks)
        .values({
          id: stock.id,
          packageId: stock.packageId,
          credentialEncrypted: encryptSecret(stock.credential),
          notes: stock.notes,
          status: stock.status,
        })
        .onConflictDoNothing();
      seededStocks += 1;
    }
  }

  // 6. Vouchers (standard + loyalty example)
  for (const v of PROMO_VOUCHERS) {
    await db
      .insert(vouchers)
      .values({
        id: `voucher-${v.code.toLowerCase()}`,
        code: v.code,
        label: v.label,
        description: v.description,
        type: v.type,
        value: v.value,
        minSubtotal: 0,
        minCustomerOrders: 0,
        isActive: true,
      })
      .onConflictDoNothing();
  }

  await db
    .insert(vouchers)
    .values({
      id: "voucher-setia15",
      code: "SETIA15",
      label: "Diskon Pelanggan Setia 15%",
      description: "Khusus pelanggan dengan minimal 3 transaksi berhasil",
      type: "percent",
      value: 15,
      minSubtotal: 20000,
      minCustomerOrders: 3,
      isActive: true,
    })
    .onConflictDoNothing();

  // 7. Hero Banners
  for (const [idx, slide] of BANNER_SLIDES.entries()) {
    await db
      .insert(banners)
      .values({
        id: slide.id,
        title: slide.label,
        subtitle: slide.subtitle,
        imageUrl: "",
        linkUrl: "/#katalog",
        accentClass: slide.accentClass,
        sortOrder: idx + 1,
        isActive: true,
      })
      .onConflictDoNothing();
  }

  // 8. Testimonials / Reviews
  for (const item of ALL_TESTIMONIALS) {
    await db
      .insert(reviews)
      .values({
        id: item.id,
        productId: matchProductIdByLabel(item.product),
        productLabel: item.product,
        authorName: item.author,
        authorInitial: item.initial,
        rating: Math.round(item.rating),
        comment: item.comment,
        isFeatured: true,
        isVisible: true,
      })
      .onConflictDoNothing();
  }

  // 9. Sample Customers & Orders
  for (const [idx, tx] of RECENT_TRANSACTIONS.entries()) {
    const customerId = `cust-sample-${idx + 1}`;
    const customerEmail = `pelanggan${idx + 1}@example.com`;
    const customerWa = tx.phoneMasked === "-" ? null : tx.phoneMasked;

    await db
      .insert(customers)
      .values({
        id: customerId,
        email: customerEmail,
        whatsapp: customerWa,
        successfulOrdersCount: 1,
        totalSpent: tx.price,
        lastOrderAt: new Date(),
      })
      .onConflictDoNothing();

    await db
      .insert(orders)
      .values({
        id: tx.id,
        invoiceCode: tx.fullInvoice ?? tx.maskedInvoice,
        customerId,
        productId: null,
        packageId: null,
        productNameSnapshot: tx.product,
        packageNameSnapshot: tx.product,
        packageGroupSnapshot: "Private",
        categoryNameSnapshot: tx.category,
        quantity: 1,
        customerEmail,
        customerWhatsapp: customerWa,
        paymentMethod: "QRIS",
        unitPrice: tx.price,
        subtotal: tx.price,
        discount: 0,
        paymentFee: 0,
        total: tx.price,
        status: "completed",
        paidAt: new Date(),
        completedAt: new Date(),
      })
      .onConflictDoNothing();
  }

  console.log(
    `[seed] Selesai! Kategori: ${INITIAL_ADMIN_CATEGORIES.length}, Produk: ${STORE_PRODUCTS.length}, Stok terenkripsi: ${seededStocks}, Transaksi contoh: ${RECENT_TRANSACTIONS.length}. (Akun admin dikelola terpisah langsung di tabel admin_users).`
  );
}

seed()
  .catch((err) => {
    console.error("[seed] Gagal menjalankan seed:", err);
    process.exitCode = 1;
  })
  .finally(() => {
    getLibsqlClient().close();
  });
