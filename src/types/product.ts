export type CatalogCategoryId = string;

export type ProductCategoryId = string;

export type ProductPackageGroup = "Private" | "Sharing" | "Family";

export type PackageFulfillmentMode = "credential_pool" | "manual_invite";

export interface StoreCategory {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly iconKey: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface ProductPackage {
  readonly id: string;
  readonly group: ProductPackageGroup;
  readonly name: string;
  readonly durationDays?: number;
  readonly price: number;
  readonly normalPrice: number;
  readonly fulfillmentMode?: PackageFulfillmentMode;
  readonly stock: number;
}

export interface ProductReview {
  readonly id: string;
  readonly author: string;
  readonly date: string;
  readonly rating: number;
  readonly comment: string;
}

export interface StoreProduct {
  readonly id: string;
  readonly slug?: string;
  readonly name: string;
  readonly categoryId: ProductCategoryId;
  readonly categoryLabel: string;
  readonly shortDescription: string;
  readonly fullDescription: string;
  readonly thumbnailUrl?: string;
  readonly bannerBgUrl?: string;
  readonly rating: string;
  readonly satisfaction: number;
  readonly sold: number;
  readonly popularRank?: number | null;
  readonly isPopular?: boolean;
  readonly packages: readonly ProductPackage[];
  readonly reviews: readonly ProductReview[];
}

export type PaymentMethodGroup = "QRIS";

export interface PaymentMethod {
  readonly id: string;
  readonly name: string;
  readonly group: PaymentMethodGroup;
  readonly fee: number;
  readonly badge?: string;
  readonly description?: string;
}

export type PromoVoucher =
  | {
      readonly code: string;
      readonly label: string;
      readonly description: string;
      readonly type: "percent";
      readonly value: number;
      readonly minSubtotal?: number;
      readonly minCustomerOrders?: number;
    }
  | {
      readonly code: string;
      readonly label: string;
      readonly description: string;
      readonly type: "flat";
      readonly value: number;
      readonly minSubtotal?: number;
      readonly minCustomerOrders?: number;
    };

export interface BannerSlide {
  readonly id: string;
  readonly label: string;
  readonly subtitle: string;
  readonly imageUrl?: string;
  readonly linkUrl?: string;
  readonly accentClass: string;
}

export interface OrderPricing {
  readonly subtotal: number;
  readonly discount: number;
  readonly paymentFee: number;
  readonly total: number;
}

export interface StoreSettingsPublic {
  readonly storeName: string;
  readonly tagline: string;
  readonly adminWhatsappNumber: string;
  readonly adminWhatsappDisplay: string;
  readonly qrisImageUrl: string;
  readonly csHours: string;
  readonly loyaltyMinOrders: number;
  readonly loyaltyDiscountPercent: number;
}
