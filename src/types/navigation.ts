export type NavTabId = "beranda" | "cek-transaksi" | "kemitraan";

export type NotificationType = "promo" | "order" | "restock";

export interface NotificationItem {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly time: string;
  readonly type: NotificationType;
  readonly read: boolean;
}
