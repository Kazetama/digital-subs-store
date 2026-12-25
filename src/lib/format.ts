import type { OrderStatusCode, TransactionStatus } from "@/types";

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTimeShort(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateShort(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function maskInvoiceCode(invoice: string): string {
  const clean = invoice.trim().toUpperCase();
  if (clean.length <= 5) return clean;
  const prefix = clean.slice(0, 3);
  const suffix = clean.slice(-2);
  const maskedLen = Math.max(4, clean.length - 5);
  return `${prefix}${"*".repeat(maskedLen)}${suffix}`;
}

export function maskPhoneNumber(phone: string | null | undefined): string {
  if (!phone) return "-";
  const trimmed = phone.trim();
  if (!trimmed || trimmed === "-") return "-";
  if (trimmed.includes("*")) return trimmed;
  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits.length < 7) return trimmed;
  const local = digits.startsWith("62") ? `0${digits.slice(2)}` : digits;
  return `${local.slice(0, 4)}****${local.slice(-4)}`;
}

export function mapOrderStatusToLabel(
  status: OrderStatusCode
): TransactionStatus {
  switch (status) {
    case "completed":
      return "Berhasil";
    case "processing":
      return "Diproses";
    case "cancelled":
      return "Dibatalkan";
    default:
      return "Menunggu";
  }
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
