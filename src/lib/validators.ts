import type { OrderPricing, PromoVoucher } from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function sanitizePhoneInput(value: string): string {
  return value.replace(/[^\d]/g, "");
}

export function isValidIndonesianPhone(phone: string): boolean {
  const digits = sanitizePhoneInput(phone);
  return digits.length >= 8 && digits.length <= 15;
}

export function calculateOrderPricing(params: {
  readonly unitPrice: number;
  readonly quantity: number;
  readonly voucher: PromoVoucher | null;
  readonly paymentFee: number;
}): OrderPricing {
  const subtotal = Math.max(0, params.unitPrice * params.quantity);
  let discount = 0;

  if (params.voucher && subtotal > 0) {
    if (params.voucher.type === "percent") {
      discount = Math.round((subtotal * params.voucher.value) / 100);
    } else {
      discount = Math.min(params.voucher.value, subtotal);
    }
  }

  const total = Math.max(0, subtotal - discount + params.paymentFee);

  return {
    subtotal,
    discount,
    paymentFee: params.paymentFee,
    total,
  };
}

export function generateInvoiceCode(): string {
  return `SUB-${Date.now().toString().slice(-4)}`;
}
