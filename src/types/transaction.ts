export type TransactionStatus = "Berhasil" | "Diproses" | "Menunggu";

export interface TransactionRecord {
  readonly id: string;
  readonly fullInvoice: string;
  readonly maskedInvoice: string;
  readonly date: string;
  readonly category: string;
  readonly product: string;
  readonly phoneMasked: string;
  readonly paymentMethod: string;
  readonly price: number;
  readonly status: TransactionStatus;
}
