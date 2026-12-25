import type { PackageFulfillmentMode, ProductPackageGroup } from "./product";
import type { OrderStatusCode } from "./transaction";

export interface AdminCategory {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly iconKey: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly productCount: number;
}

export type DigitalStockStatus = "available" | "reserved" | "sold";

export interface AdminProductPackage {
  readonly id: string;
  readonly group: ProductPackageGroup;
  readonly name: string;
  readonly durationDays: number;
  readonly price: number;
  readonly normalPrice: number;
  readonly fulfillmentMode: PackageFulfillmentMode;
  readonly manualStock: number;
  readonly availableStockCount: number;
  readonly effectiveStock: number;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface AdminProductStock {
  readonly id: string;
  readonly packageId: string;
  readonly orderId: string | null;
  readonly credential: string;
  readonly notes: string;
  readonly status: DigitalStockStatus;
  readonly createdAt: string;
}

export interface AdminProduct {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly categoryId: string;
  readonly categoryName: string;
  readonly shortDescription: string;
  readonly fullDescription: string;
  readonly thumbnailUrl: string;
  readonly bannerBgUrl: string;
  readonly isPopular: boolean;
  readonly popularRank: number | null;
  readonly rating: string;
  readonly satisfaction: number;
  readonly sold: number;
  readonly isActive: boolean;
  readonly packages: readonly AdminProductPackage[];
  readonly stocks: readonly AdminProductStock[];
}

export type ProductEditorTab = "info" | "packages" | "stocks";

export interface AdminAllocatedStock {
  readonly id: string;
  readonly credential: string;
  readonly notes: string;
  readonly status: DigitalStockStatus;
}

export interface AdminOrder {
  readonly id: string;
  readonly invoiceCode: string;
  readonly customerId: string | null;
  readonly productId: string | null;
  readonly packageId: string | null;
  readonly productName: string;
  readonly packageName: string;
  readonly packageGroup: string;
  readonly categoryName: string;
  readonly fulfillmentMode: PackageFulfillmentMode;
  readonly quantity: number;
  readonly customerEmail: string;
  readonly customerWhatsapp: string | null;
  readonly customerSuccessfulOrders: number;
  readonly voucherCode: string | null;
  readonly paymentMethod: string;
  readonly unitPrice: number;
  readonly subtotal: number;
  readonly discount: number;
  readonly paymentFee: number;
  readonly total: number;
  readonly status: OrderStatusCode;
  readonly adminNotes: string;
  readonly createdAt: string;
  readonly paidAt: string | null;
  readonly completedAt: string | null;
  readonly allocatedStocks: readonly AdminAllocatedStock[];
}

export interface AdminCustomer {
  readonly id: string;
  readonly email: string;
  readonly whatsapp: string | null;
  readonly name: string | null;
  readonly successfulOrdersCount: number;
  readonly totalSpent: number;
  readonly lastOrderAt: string | null;
  readonly notes: string;
  readonly isLoyal: boolean;
}

export interface AdminVoucher {
  readonly id: string;
  readonly code: string;
  readonly label: string;
  readonly description: string;
  readonly type: "percent" | "flat";
  readonly value: number;
  readonly minSubtotal: number;
  readonly minCustomerOrders: number;
  readonly maxUses: number | null;
  readonly usedCount: number;
  readonly expiresAt: string | null;
  readonly isActive: boolean;
}

export interface AdminBanner {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageUrl: string;
  readonly linkUrl: string;
  readonly accentClass: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface AdminReview {
  readonly id: string;
  readonly productId: string | null;
  readonly productLabel: string;
  readonly authorName: string;
  readonly authorInitial: string;
  readonly rating: number;
  readonly comment: string;
  readonly isFeatured: boolean;
  readonly isVisible: boolean;
  readonly createdAt: string;
}

export interface AdminStoreSettings {
  readonly storeName: string;
  readonly tagline: string;
  readonly adminWhatsappNumber: string;
  readonly adminWhatsappDisplay: string;
  readonly qrisImageUrl: string;
  readonly csHours: string;
  readonly loyaltyMinOrders: number;
  readonly loyaltyDiscountPercent: number;
}

export interface AdminLowStockItem {
  readonly productId: string;
  readonly productName: string;
  readonly packageId: string;
  readonly packageName: string;
  readonly group: ProductPackageGroup;
  readonly fulfillmentMode: PackageFulfillmentMode;
  readonly stock: number;
}

export interface AdminDashboardOverviewData {
  readonly pendingOrdersCount: number;
  readonly processingOrdersCount: number;
  readonly completedOrdersCount: number;
  readonly totalRevenue: number;
  readonly todayRevenue: number;
  readonly activeProductsCount: number;
  readonly totalProductsCount: number;
  readonly totalCategoriesCount: number;
  readonly totalCustomersCount: number;
  readonly loyalCustomersCount: number;
  readonly activeVouchersCount: number;
  readonly missingMediaProductsCount: number;
  readonly qrisConfigured: boolean;
  readonly lowStockItems: readonly AdminLowStockItem[];
  readonly pendingOrders: readonly AdminOrder[];
  readonly recentOrders: readonly AdminOrder[];
}
