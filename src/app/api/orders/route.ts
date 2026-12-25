import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { QRIS_PAYMENT_METHOD } from "@/data/payment";
import { db } from "@/db";
import {
  categories,
  customers,
  digitalStocks,
  orders,
  productPackages,
  products,
  vouchers,
} from "@/db/schema";
import { formatRupiah } from "@/lib/format";
import { getPublicStoreSettings } from "@/lib/server/storefront";
import {
  calculateOrderPricing,
  formatIndonesianPhone,
  generateInvoiceCode,
  isValidEmail,
  isValidIndonesianPhone,
} from "@/lib/validators";
import { buildAdminWhatsAppOrderUrl } from "@/lib/whatsapp";
import type { PromoVoucher } from "@/types";

interface CreateOrderBody {
  readonly productSlug?: unknown;
  readonly packageId?: unknown;
  readonly quantity?: unknown;
  readonly email?: unknown;
  readonly whatsapp?: unknown;
  readonly voucherCode?: unknown;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateOrderBody;
    const productSlug =
      typeof body.productSlug === "string" ? body.productSlug.trim() : "";
    const packageId =
      typeof body.packageId === "string" ? body.packageId.trim() : "";
    const quantity =
      typeof body.quantity === "number" && Number.isInteger(body.quantity)
        ? body.quantity
        : 1;
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const whatsappRaw =
      typeof body.whatsapp === "string" ? body.whatsapp.trim() : "";
    const voucherCode =
      typeof body.voucherCode === "string"
        ? body.voucherCode.trim().toUpperCase()
        : "";

    if (!productSlug || !packageId) {
      return NextResponse.json(
        { ok: false, error: "Produk dan paket layanan wajib dipilih." },
        { status: 400 }
      );
    }

    if (quantity < 1 || quantity > 20) {
      return NextResponse.json(
        { ok: false, error: "Jumlah pembelian tidak valid (1 - 20)." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Masukkan alamat email aktif yang valid (wajib)." },
        { status: 400 }
      );
    }

    if (whatsappRaw.length > 0 && !isValidIndonesianPhone(whatsappRaw)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Format nomor WhatsApp tidak valid. Kosongkan jika tidak ingin mengisi.",
        },
        { status: 400 }
      );
    }

    const formattedWhatsapp = whatsappRaw
      ? formatIndonesianPhone(whatsappRaw)
      : null;

    const [productRow] = await db
      .select()
      .from(products)
      .where(and(eq(products.slug, productSlug), eq(products.isActive, true)))
      .limit(1);

    if (!productRow) {
      return NextResponse.json(
        { ok: false, error: "Produk tidak ditemukan atau sedang nonaktif." },
        { status: 404 }
      );
    }

    const [pkgRow] = await db
      .select()
      .from(productPackages)
      .where(
        and(
          eq(productPackages.id, packageId),
          eq(productPackages.productId, productRow.id),
          eq(productPackages.isActive, true)
        )
      )
      .limit(1);

    if (!pkgRow) {
      return NextResponse.json(
        { ok: false, error: "Paket layanan tidak ditemukan atau nonaktif." },
        { status: 404 }
      );
    }

    // Check real stock availability
    let availableStock = pkgRow.manualStock;
    if (pkgRow.fulfillmentMode === "credential_pool") {
      const [countRow] = await db
        .select({ count: sql<number>`count(*)` })
        .from(digitalStocks)
        .where(
          and(
            eq(digitalStocks.packageId, pkgRow.id),
            eq(digitalStocks.status, "available")
          )
        );
      availableStock = Number(countRow?.count ?? 0);
    }

    if (availableStock < quantity) {
      return NextResponse.json(
        {
          ok: false,
          error:
            availableStock <= 0
              ? "Maaf, stok untuk paket ini sedang habis."
              : `Stok tersedia saat ini hanya ${availableStock}. Kurangi jumlah pesanan.`,
        },
        { status: 409 }
      );
    }

    // Upsert customer record (keyed by required email + optional WhatsApp)
    const now = new Date();
    const [existingCustomer] = await db
      .select()
      .from(customers)
      .where(eq(customers.email, email))
      .limit(1);

    let customerId: string;
    let customerSuccessfulOrders = 0;

    if (existingCustomer) {
      customerId = existingCustomer.id;
      customerSuccessfulOrders = existingCustomer.successfulOrdersCount;
      if (formattedWhatsapp && formattedWhatsapp !== existingCustomer.whatsapp) {
        await db
          .update(customers)
          .set({ whatsapp: formattedWhatsapp, updatedAt: now })
          .where(eq(customers.id, existingCustomer.id));
      }
    } else {
      customerId = `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.insert(customers).values({
        id: customerId,
        email,
        whatsapp: formattedWhatsapp,
        successfulOrdersCount: 0,
        totalSpent: 0,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Validate voucher server-side if provided
    let appliedVoucher: PromoVoucher | null = null;
    let voucherId: string | null = null;

    if (voucherCode) {
      const [vRow] = await db
        .select()
        .from(vouchers)
        .where(eq(vouchers.code, voucherCode))
        .limit(1);

      if (!vRow || !vRow.isActive) {
        return NextResponse.json(
          { ok: false, error: "Kode voucher tidak valid atau sudah nonaktif." },
          { status: 400 }
        );
      }

      if (vRow.expiresAt && vRow.expiresAt.getTime() < now.getTime()) {
        return NextResponse.json(
          { ok: false, error: "Kode voucher sudah kedaluwarsa." },
          { status: 400 }
        );
      }

      if (vRow.maxUses !== null && vRow.usedCount >= vRow.maxUses) {
        return NextResponse.json(
          { ok: false, error: "Kuota voucher sudah habis." },
          { status: 400 }
        );
      }

      const rawSubtotal = pkgRow.price * quantity;
      if (vRow.minSubtotal > rawSubtotal) {
        return NextResponse.json(
          {
            ok: false,
            error: `Minimal belanja ${formatRupiah(vRow.minSubtotal)} untuk voucher ${vRow.code}.`,
          },
          { status: 400 }
        );
      }

      if (vRow.minCustomerOrders > customerSuccessfulOrders) {
        return NextResponse.json(
          {
            ok: false,
            error: `Voucher ${vRow.code} khusus pelanggan setia (minimal ${vRow.minCustomerOrders} transaksi berhasil).`,
          },
          { status: 400 }
        );
      }

      voucherId = vRow.id;
      appliedVoucher = {
        code: vRow.code,
        label: vRow.label,
        description: vRow.description,
        type: vRow.type,
        value: vRow.value,
      };
    }

    const pricing = calculateOrderPricing({
      unitPrice: pkgRow.price,
      quantity,
      voucher: appliedVoucher,
      paymentFee: QRIS_PAYMENT_METHOD.fee,
    });

    const [[categoryRow], settings] = await Promise.all([
      db
        .select({ name: categories.name })
        .from(categories)
        .where(eq(categories.id, productRow.categoryId))
        .limit(1),
      getPublicStoreSettings(),
    ]);

    const invoiceCode = generateInvoiceCode();
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    await db.insert(orders).values({
      id: orderId,
      invoiceCode,
      customerId,
      productId: productRow.id,
      packageId: pkgRow.id,
      productNameSnapshot: productRow.name,
      packageNameSnapshot: pkgRow.name,
      packageGroupSnapshot: pkgRow.group,
      categoryNameSnapshot: categoryRow?.name ?? "Lainnya",
      quantity,
      customerEmail: email,
      customerWhatsapp: formattedWhatsapp,
      voucherId,
      voucherCodeSnapshot: appliedVoucher?.code ?? null,
      paymentMethod: "QRIS",
      unitPrice: pkgRow.price,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      paymentFee: pricing.paymentFee,
      total: pricing.total,
      status: "pending",
      adminNotes: "",
      createdAt: now,
      updatedAt: now,
    });

    const whatsappUrl = buildAdminWhatsAppOrderUrl({
      invoiceCode,
      productName: productRow.name,
      selectedPackage: { name: pkgRow.name, group: pkgRow.group },
      quantity,
      email,
      whatsapp: whatsappRaw,
      voucher: appliedVoucher,
      paymentMethodName: QRIS_PAYMENT_METHOD.name,
      pricing,
      adminWhatsappNumber: settings.adminWhatsappNumber,
    });

    return NextResponse.json(
      {
        ok: true,
        order: {
          id: orderId,
          invoiceCode,
          pricing,
          whatsappUrl,
          qrisImageUrl: settings.qrisImageUrl,
          adminWhatsappDisplay: settings.adminWhatsappDisplay,
          adminWhatsappNumber: settings.adminWhatsappNumber,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/orders]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal membuat pesanan. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
