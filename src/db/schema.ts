import { relations } from "drizzle-orm";
import { index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const PACKAGE_GROUPS = ["Private", "Sharing", "Family"] as const;
export type PackageGroupDb = (typeof PACKAGE_GROUPS)[number];

export const FULFILLMENT_MODES = ["credential_pool", "manual_invite"] as const;
export type FulfillmentModeDb = (typeof FULFILLMENT_MODES)[number];

export const STOCK_STATUSES = ["available", "reserved", "sold"] as const;
export type StockStatusDb = (typeof STOCK_STATUSES)[number];

export const ORDER_STATUSES = [
  "pending",
  "processing",
  "completed",
  "cancelled",
] as const;
export type OrderStatusDb = (typeof ORDER_STATUSES)[number];

export const VOUCHER_TYPES = ["percent", "flat"] as const;
export type VoucherTypeDb = (typeof VOUCHER_TYPES)[number];

const nowDate = () => new Date();

// 1. Admin Users
export const adminUsers = sqliteTable("admin_users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin"] }).notNull().default("admin"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(nowDate),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(nowDate),
});

// 2. Admin Sessions (Server-side session tokens, SHA-256 hashed)
export const adminSessions = sqliteTable(
  "admin_sessions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [
    index("idx_admin_sessions_user_id").on(table.userId),
    index("idx_admin_sessions_expires_at").on(table.expiresAt),
  ]
);

// 3. Store Settings (Singleton row id = "default")
export const storeSettings = sqliteTable("store_settings", {
  id: text("id").primaryKey(),
  storeName: text("store_name").notNull().default("subapps"),
  tagline: text("tagline")
    .notNull()
    .default("Toko Aplikasi Langganan Premium"),
  adminWhatsappNumber: text("admin_whatsapp_number")
    .notNull()
    .default("62881038266245"),
  adminWhatsappDisplay: text("admin_whatsapp_display")
    .notNull()
    .default("+62 881-0382-66245"),
  qrisImageUrl: text("qris_image_url").notNull().default(""),
  csHours: text("cs_hours").notNull().default("08:00 - 21:00 WIB"),
  loyaltyMinOrders: integer("loyalty_min_orders").notNull().default(3),
  loyaltyDiscountPercent: integer("loyalty_discount_percent")
    .notNull()
    .default(5),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(nowDate),
});

// 4. Categories
export const categories = sqliteTable(
  "categories",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    iconKey: text("icon_key").notNull().default("grid"),
    sortOrder: integer("sort_order").notNull().default(1),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [index("idx_categories_sort_order").on(table.sortOrder)]
);

// 5. Products
export const products = sqliteTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    shortDescription: text("short_description").notNull().default(""),
    fullDescription: text("full_description").notNull().default(""),
    thumbnailUrl: text("thumbnail_url").notNull().default(""),
    bannerBgUrl: text("banner_bg_url").notNull().default(""),
    isPopular: integer("is_popular", { mode: "boolean" })
      .notNull()
      .default(false),
    popularRank: integer("popular_rank"),
    rating: real("rating").notNull().default(5.0),
    satisfaction: integer("satisfaction").notNull().default(98),
    soldCount: integer("sold_count").notNull().default(0),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [
    index("idx_products_category_id").on(table.categoryId),
    index("idx_products_popular").on(table.isPopular, table.popularRank),
  ]
);

// 6. Product Packages
export const productPackages = sqliteTable(
  "product_packages",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    group: text("group", { enum: PACKAGE_GROUPS }).notNull(),
    name: text("name").notNull(),
    durationDays: integer("duration_days").notNull().default(30),
    price: integer("price").notNull(),
    normalPrice: integer("normal_price").notNull(),
    fulfillmentMode: text("fulfillment_mode", { enum: FULFILLMENT_MODES })
      .notNull()
      .default("credential_pool"),
    manualStock: integer("manual_stock").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(1),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [index("idx_product_packages_product_id").on(table.productId)]
);

// 7. Customers (Email required key + optional WhatsApp for repeat-buyer loyalty)
export const customers = sqliteTable(
  "customers",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    whatsapp: text("whatsapp"),
    name: text("name"),
    successfulOrdersCount: integer("successful_orders_count")
      .notNull()
      .default(0),
    totalSpent: integer("total_spent").notNull().default(0),
    lastOrderAt: integer("last_order_at", { mode: "timestamp_ms" }),
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [index("idx_customers_whatsapp").on(table.whatsapp)]
);

// 8. Promo Vouchers (supports general & loyalty-only vouchers)
export const vouchers = sqliteTable("vouchers", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  label: text("label").notNull(),
  description: text("description").notNull().default(""),
  type: text("type", { enum: VOUCHER_TYPES }).notNull(),
  value: integer("value").notNull(),
  minSubtotal: integer("min_subtotal").notNull().default(0),
  minCustomerOrders: integer("min_customer_orders").notNull().default(0),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").notNull().default(0),
  expiresAt: integer("expires_at", { mode: "timestamp_ms" }),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(nowDate),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(nowDate),
});

// 9. Orders (QRIS -> WhatsApp Admin confirmation flow)
export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    invoiceCode: text("invoice_code").notNull().unique(),
    customerId: text("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    productId: text("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    packageId: text("package_id").references(() => productPackages.id, {
      onDelete: "set null",
    }),
    productNameSnapshot: text("product_name_snapshot").notNull(),
    packageNameSnapshot: text("package_name_snapshot").notNull(),
    packageGroupSnapshot: text("package_group_snapshot").notNull(),
    categoryNameSnapshot: text("category_name_snapshot").notNull(),
    quantity: integer("quantity").notNull().default(1),
    customerEmail: text("customer_email").notNull(),
    customerWhatsapp: text("customer_whatsapp"),
    voucherId: text("voucher_id").references(() => vouchers.id, {
      onDelete: "set null",
    }),
    voucherCodeSnapshot: text("voucher_code_snapshot"),
    paymentMethod: text("payment_method").notNull().default("QRIS"),
    unitPrice: integer("unit_price").notNull(),
    subtotal: integer("subtotal").notNull(),
    discount: integer("discount").notNull().default(0),
    paymentFee: integer("payment_fee").notNull().default(0),
    total: integer("total").notNull(),
    status: text("status", { enum: ORDER_STATUSES })
      .notNull()
      .default("pending"),
    adminNotes: text("admin_notes").notNull().default(""),
    paidAt: integer("paid_at", { mode: "timestamp_ms" }),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [
    index("idx_orders_status").on(table.status),
    index("idx_orders_customer_email").on(table.customerEmail),
    index("idx_orders_created_at").on(table.createdAt),
  ]
);

// 10. Digital Stocks (AES-256-GCM encrypted credentials tied to package & order)
export const digitalStocks = sqliteTable(
  "digital_stocks",
  {
    id: text("id").primaryKey(),
    packageId: text("package_id")
      .notNull()
      .references(() => productPackages.id, { onDelete: "cascade" }),
    orderId: text("order_id").references(() => orders.id, {
      onDelete: "set null",
    }),
    credentialEncrypted: text("credential_encrypted").notNull(),
    notes: text("notes").notNull().default(""),
    status: text("status", { enum: STOCK_STATUSES })
      .notNull()
      .default("available"),
    reservedUntil: integer("reserved_until", { mode: "timestamp_ms" }),
    soldAt: integer("sold_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [
    index("idx_digital_stocks_pkg_status").on(table.packageId, table.status),
    index("idx_digital_stocks_order_id").on(table.orderId),
  ]
);

// 11. Hero Banners
export const banners = sqliteTable(
  "banners",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    imageUrl: text("image_url").notNull().default(""),
    linkUrl: text("link_url").notNull().default(""),
    accentClass: text("accent_class").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(1),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [index("idx_banners_sort_order").on(table.sortOrder)]
);

// 12. Product & Storefront Reviews / Testimonials
export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").references(() => products.id, {
      onDelete: "cascade",
    }),
    productLabel: text("product_label").notNull(),
    authorName: text("author_name").notNull(),
    authorInitial: text("author_initial").notNull(),
    rating: integer("rating").notNull().default(5),
    comment: text("comment").notNull(),
    isFeatured: integer("is_featured", { mode: "boolean" })
      .notNull()
      .default(false),
    isVisible: integer("is_visible", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(nowDate),
  },
  (table) => [index("idx_reviews_product_id").on(table.productId)]
);

// ===========================================
// Drizzle Relational Definitions
// ===========================================
export const adminUsersRelations = relations(adminUsers, ({ many }) => ({
  sessions: many(adminSessions),
}));

export const adminSessionsRelations = relations(adminSessions, ({ one }) => ({
  user: one(adminUsers, {
    fields: [adminSessions.userId],
    references: [adminUsers.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  packages: many(productPackages),
  reviews: many(reviews),
  orders: many(orders),
}));

export const productPackagesRelations = relations(
  productPackages,
  ({ one, many }) => ({
    product: one(products, {
      fields: [productPackages.productId],
      references: [products.id],
    }),
    stocks: many(digitalStocks),
    orders: many(orders),
  })
);

export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(orders),
}));

export const vouchersRelations = relations(vouchers, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  product: one(products, {
    fields: [orders.productId],
    references: [products.id],
  }),
  package: one(productPackages, {
    fields: [orders.packageId],
    references: [productPackages.id],
  }),
  voucher: one(vouchers, {
    fields: [orders.voucherId],
    references: [vouchers.id],
  }),
  allocatedStocks: many(digitalStocks),
}));

export const digitalStocksRelations = relations(digitalStocks, ({ one }) => ({
  package: one(productPackages, {
    fields: [digitalStocks.packageId],
    references: [productPackages.id],
  }),
  order: one(orders, {
    fields: [digitalStocks.orderId],
    references: [orders.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
}));
