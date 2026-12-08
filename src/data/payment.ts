import type { PaymentMethod, PromoVoucher } from "@/types";

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  {
    id: "qris",
    name: "QRIS (Semua E-Wallet & Bank)",
    group: "QRIS",
    fee: 0,
    badge: "Instan",
  },
  { id: "gopay", name: "GoPay", group: "E-Wallet", fee: 1000 },
  { id: "dana", name: "DANA", group: "E-Wallet", fee: 1000 },
  { id: "ovo", name: "OVO", group: "E-Wallet", fee: 1000 },
  {
    id: "bca-va",
    name: "BCA Virtual Account",
    group: "Virtual Account",
    fee: 2500,
  },
  {
    id: "mandiri-va",
    name: "Mandiri Virtual Account",
    group: "Virtual Account",
    fee: 2500,
  },
];

export const PROMO_VOUCHERS: readonly PromoVoucher[] = [
  {
    code: "SUBAPPS10",
    label: "Diskon 10%",
    description: "Potongan 10% untuk semua paket aplikasi premium",
    type: "percent",
    value: 10,
  },
  {
    code: "HEMAT5K",
    label: "Potongan Rp 5.000",
    description: "Diskon langsung Rp 5.000 tanpa minimal belanja",
    type: "flat",
    value: 5000,
  },
];

export const ORDER_STEPS: readonly string[] = [
  "Pilih produk atau paket yang diinginkan.",
  "Lengkapi formulir pemesanan jika diperlukan.",
  "Tentukan jumlah pembelian jika tersedia.",
  "Isi email dan nomor WhatsApp aktif.",
  "Periksa kembali seluruh data yang telah diisi.",
  "Pilih metode pembayaran yang tersedia.",
];

export function findVoucherByCode(code: string): PromoVoucher | undefined {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;
  return PROMO_VOUCHERS.find((voucher) => voucher.code === normalized);
}
