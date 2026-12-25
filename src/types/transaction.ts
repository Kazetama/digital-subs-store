export type TransactionStatus =
  | "Berhasil"
  | "Diproses"
  | "Menunggu"
  | "Dibatalkan";

export type OrderStatusCode =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled";

export interface TransactionRecord {
  readonly id: string;
  readonly fullInvoice?: string;
  readonly maskedInvoice: string;
  readonly date: string;
  readonly category: string;
  readonly product: string;
  readonly packageName?: string;
  readonly quantity?: number;
  readonly phoneMasked: string;
  readonly paymentMethod: string;
  readonly price: number;
  readonly status: TransactionStatus;
  readonly statusCode?: OrderStatusCode;
}
