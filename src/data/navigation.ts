import type { NotificationItem } from "@/types";

export const INITIAL_NOTIFICATIONS: readonly NotificationItem[] = [
  {
    id: "notif-1",
    title: "Flash Sale Akhir Pekan",
    message: "Diskon hingga 25% untuk langganan ChatGPT Plus & Canva Pro.",
    time: "Baru saja",
    type: "promo",
    read: false,
  },
  {
    id: "notif-2",
    title: "Pesanan #SUB-8421 Aktif",
    message: "Akun Spotify Premium Family 1 Bulan sudah dikirim ke email Anda.",
    time: "12 menit lalu",
    type: "order",
    read: false,
  },
  {
    id: "notif-3",
    title: "Stok Restock: Netflix 4K",
    message: "Slot Netflix Ultra HD Private kembali tersedia untuk pemesanan.",
    time: "1 jam lalu",
    type: "restock",
    read: false,
  },
  {
    id: "notif-4",
    title: "Program Kemitraan subapps",
    message: "Gabung sebagai reseller dan dapatkan komisi hingga 15%.",
    time: "Kemarin",
    type: "promo",
    read: true,
  },
];
