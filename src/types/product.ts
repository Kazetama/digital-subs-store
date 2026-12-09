export type CatalogCategoryId =
  | "semua"
  | "ai"
  | "streaming"
  | "desain"
  | "musik"
  | "office"
  | "edukasi"
  | "vpn";

export type ProductCategoryId = Exclude<CatalogCategoryId, "semua">;

export type ProductPackageGroup = "Private" | "Sharing" | "Family";

export interface ProductPackage {
  readonly id: string;
  readonly group: ProductPackageGroup;
  readonly name: string;
  readonly price: number;
  readonly normalPrice: number;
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
  readonly popularRank?: number;
  readonly isPopular?: boolean;
  readonly packages: readonly ProductPackage[];
  readonly reviews: readonly ProductReview[];
}

export type PaymentMethodGroup = "QRIS" | "E-Wallet" | "Virtual Account";

export interface PaymentMethod {
  readonly id: string;
  readonly name: string;
  readonly group: PaymentMethodGroup;
  readonly fee: number;
  readonly badge?: string;
}

export type PromoVoucher =
  | {
      readonly code: string;
      readonly label: string;
      readonly description: string;
      readonly type: "percent";
      readonly value: number;
    }
  | {
      readonly code: string;
      readonly label: string;
      readonly description: string;
      readonly type: "flat";
      readonly value: number;
    };

export interface BannerSlide {
  readonly id: string;
  readonly label: string;
  readonly subtitle: string;
  readonly accentClass: string;
}

export interface OrderPricing {
  readonly subtotal: number;
  readonly discount: number;
  readonly paymentFee: number;
  readonly total: number;
}
