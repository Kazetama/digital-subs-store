import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { customers, vouchers } from "@/db/schema";
import { formatRupiah } from "@/lib/format";

interface ValidateVoucherBody {
  readonly code?: unknown;
  readonly subtotal?: unknown;
  readonly email?: unknown;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ValidateVoucherBody;
    const code =
      typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const subtotal =
      typeof body.subtotal === "number" && Number.isFinite(body.subtotal)
        ? Math.max(0, body.subtotal)
        : 0;
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!code) {
      return NextResponse.json(
        { ok: false, error: "Masukkan kode voucher terlebih dahulu." },
        { status: 400 }
      );
    }

    const [voucher] = await db
      .select()
      .from(vouchers)
      .where(eq(vouchers.code, code))
      .limit(1);

    if (!voucher || !voucher.isActive) {
      return NextResponse.json(
        {
          ok: false,
          error: "Kode voucher tidak ditemukan atau sedang nonaktif.",
        },
        { status: 404 }
      );
    }

    if (voucher.expiresAt && voucher.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { ok: false, error: "Kode voucher sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    if (voucher.maxUses !== null && voucher.usedCount >= voucher.maxUses) {
      return NextResponse.json(
        { ok: false, error: "Kuota pemakaian voucher ini sudah habis." },
        { status: 400 }
      );
    }

    if (subtotal > 0 && voucher.minSubtotal > subtotal) {
      return NextResponse.json(
        {
          ok: false,
          error: `Minimal belanja ${formatRupiah(voucher.minSubtotal)} untuk memakai voucher ini.`,
        },
        { status: 400 }
      );
    }

    if (voucher.minCustomerOrders > 0) {
      if (!email) {
        return NextResponse.json(
          {
            ok: false,
            error: `Voucher pelanggan setia ini membutuhkan minimal ${voucher.minCustomerOrders} transaksi berhasil. Masukkan email kamu dulu di Step 3.`,
          },
          { status: 400 }
        );
      }

      const [customer] = await db
        .select({ successfulOrdersCount: customers.successfulOrdersCount })
        .from(customers)
        .where(eq(customers.email, email))
        .limit(1);

      const orderCount = customer?.successfulOrdersCount ?? 0;
      if (orderCount < voucher.minCustomerOrders) {
        return NextResponse.json(
          {
            ok: false,
            error: `Voucher ini khusus pelanggan setia dengan minimal ${voucher.minCustomerOrders} transaksi berhasil (riwayat email kamu: ${orderCount}x).`,
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({
      ok: true,
      voucher: {
        code: voucher.code,
        label: voucher.label,
        description: voucher.description,
        type: voucher.type,
        value: voucher.value,
        minSubtotal: voucher.minSubtotal,
        minCustomerOrders: voucher.minCustomerOrders,
      },
    });
  } catch (error) {
    console.error("[POST /api/vouchers/validate]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memeriksa voucher. Coba lagi." },
      { status: 500 }
    );
  }
}
