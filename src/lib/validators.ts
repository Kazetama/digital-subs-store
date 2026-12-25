import type {
  LoginCredentials,
  LoginFieldErrors,
  OrderPricing,
  PromoVoucher,
} from "@/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 6;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function sanitizePhoneInput(value: string): string {
  return value.replace(/[^\d]/g, "");
}

export function normalizeIndonesianPhone(value: string): string {
  const digits = sanitizePhoneInput(value);
  if (digits.startsWith("62")) {
    return digits.slice(2);
  }
  if (digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function formatIndonesianPhone(value: string): string {
  const local = normalizeIndonesianPhone(value);
  return local ? `+62${local}` : "";
}

export function isValidIndonesianPhone(phone: string): boolean {
  const local = normalizeIndonesianPhone(phone);
  return local.length >= 8 && local.length <= 14;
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
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const randomSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `INV${year}${month}${day}${randomSuffix}`;
}

export function validateLoginCredentials(
  credentials: Pick<LoginCredentials, "email" | "password">
): LoginFieldErrors {
  const email = credentials.email.trim();
  const password = credentials.password;

  return {
    ...(email
      ? !isValidEmail(email)
        ? { email: "Format email tidak valid." }
        : {}
      : { email: "Email wajib diisi." }),
    ...(password
      ? password.length < MIN_PASSWORD_LENGTH
        ? {
            password: `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`,
          }
        : {}
      : { password: "Kata sandi wajib diisi." }),
  };
}

export function hasFieldErrors(errors: LoginFieldErrors): boolean {
  return Boolean(errors.email || errors.password || errors.form);
}
