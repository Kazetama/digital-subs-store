import type { PaymentMethod, PromoVoucher } from "@/types";

export const ADMIN_WHATSAPP_NUMBER = "62881038266245";
export const ADMIN_WHATSAPP_DISPLAY = "+62 881-0382-66245";

export const QRIS_PAYMENT_METHOD: PaymentMethod = {
  id: "qris",
  name: "QRIS (Semua E-Wallet & Mobile Banking)",
  group: "QRIS",
  fee: 0,
  badge: "Bebas Admin",
  description:
    "Bayar via scan QRIS, lalu kirim data pesanan & bukti pembayaran ke WhatsApp Admin.",
};

export const PAYMENT_METHODS: readonly PaymentMethod[] = [QRIS_PAYMENT_METHOD];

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
  "Pilih produk atau paket layanan yang diinginkan.",
  "Tentukan jumlah pembelian sesuai ketersediaan stok.",
  "Isi alamat email aktif (wajib untuk pengiriman akun).",
  "Isi nomor WhatsApp jika berkenan (opsional, untuk info promo & diskon pelanggan setia).",
  "Masukkan kode voucher promo jika tersedia.",
  "Lakukan pembayaran melalui QRIS dan kirim bukti bayar ke WhatsApp Admin.",
];

export function findVoucherByCode(code: string): PromoVoucher | undefined {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;
  return PROMO_VOUCHERS.find((voucher) => voucher.code === normalized);
}
