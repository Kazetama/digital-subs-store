import { ADMIN_WHATSAPP_NUMBER } from "@/data/payment";
import { formatRupiah } from "@/lib/format";
import { formatIndonesianPhone, sanitizePhoneInput } from "@/lib/validators";
import type { OrderPricing, ProductPackage, PromoVoucher } from "@/types";

export interface AdminWhatsAppOrderPayload {
  readonly invoiceCode: string;
  readonly productName: string;
  readonly selectedPackage: Pick<ProductPackage, "name" | "group">;
  readonly quantity: number;
  readonly email: string;
  readonly whatsapp?: string;
  readonly voucher: PromoVoucher | null;
  readonly paymentMethodName: string;
  readonly pricing: OrderPricing;
  readonly adminWhatsappNumber?: string;
}

export function buildAdminWhatsAppOrderMessage(
  payload: AdminWhatsAppOrderPayload
): string {
  const formattedPhone = payload.whatsapp
    ? formatIndonesianPhone(payload.whatsapp)
    : "";

  const lines: string[] = [
    "Halo Admin *subapps*, saya ingin mengonfirmasi pesanan:",
    "",
    `• *No. Invoice:* ${payload.invoiceCode}`,
    `• *Produk:* ${payload.productName}`,
    `• *Paket:* ${payload.selectedPackage.name} (${payload.selectedPackage.group})`,
    `• *Jumlah:* ${payload.quantity}x`,
    `• *Email:* ${payload.email.trim()}`,
    `• *No. HP / WA:* ${formattedPhone || "- (Tidak diisi)"}`,
    `• *Metode Pembayaran:* ${payload.paymentMethodName}`,
    `• *Subtotal:* ${formatRupiah(payload.pricing.subtotal)}`,
  ];

  if (payload.voucher && payload.pricing.discount > 0) {
    lines.push(
      `• *Voucher:* ${payload.voucher.code} (-${formatRupiah(payload.pricing.discount)})`
    );
  }

  lines.push(
    `• *Total Bayar:* ${formatRupiah(payload.pricing.total)}`,
    "",
    "Berikut saya lampirkan bukti pembayaran QRIS. Mohon diproses ya, terima kasih!"
  );

  return lines.join("\n");
}

export function buildAdminWhatsAppOrderUrl(
  payload: AdminWhatsAppOrderPayload
): string {
  const target =
    sanitizePhoneInput(payload.adminWhatsappNumber ?? "") ||
    ADMIN_WHATSAPP_NUMBER;
  const message = buildAdminWhatsAppOrderMessage(payload);
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function buildAdminWhatsAppSupportUrl(
  customMessage?: string,
  adminWhatsappNumber?: string
): string {
  const target =
    sanitizePhoneInput(adminWhatsappNumber ?? "") || ADMIN_WHATSAPP_NUMBER;
  const message =
    customMessage ??
    "Halo Admin subapps, saya butuh bantuan mengenai layanan di subapps.";
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerDeliveryWhatsAppUrl(params: {
  readonly customerWhatsapp: string;
  readonly invoiceCode: string;
  readonly productName: string;
  readonly packageName: string;
  readonly credentials: readonly string[];
}): string {
  const digits = sanitizePhoneInput(params.customerWhatsapp);
  const target = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
      ? digits
      : `62${digits}`;

  const lines = [
    `Halo! Pesanan *${params.invoiceCode}* di *subapps* sudah *BERHASIL* diproses.`,
    "",
    `• *Produk:* ${params.productName}`,
    `• *Paket:* ${params.packageName}`,
  ];

  if (params.credentials.length > 0) {
    lines.push("", "*Detail Akun / Aktivasi:*");
    for (const cred of params.credentials) {
      lines.push(cred);
    }
  } else {
    lines.push(
      "",
      "Aktivasi / invite ke email Anda sudah diproses. Silakan cek inbox / spam email Anda."
    );
  }

  lines.push("", "Terima kasih sudah berlangganan di subapps!");

  return `https://wa.me/${target}?text=${encodeURIComponent(lines.join("\n"))}`;
}
