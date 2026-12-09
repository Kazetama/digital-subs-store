import type { ProductPackageGroup } from "./product";

export interface AdminCategory {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export type DigitalStockStatus = "available" | "reserved" | "sold";

export interface AdminProductPackage {
  readonly id: string;
  readonly group: ProductPackageGroup;
  readonly name: string;
  readonly durationDays: number;
  readonly price: number;
  readonly normalPrice: number;
  readonly isActive: boolean;
}

export interface AdminProductStock {
  readonly id: string;
  readonly packageId: string;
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
  readonly sold: number;
  readonly isActive: boolean;
  readonly packages: readonly AdminProductPackage[];
  readonly stocks: readonly AdminProductStock[];
}

export type ProductEditorTab = "info" | "packages" | "stocks";
