import { connection, NextResponse } from "next/server";

import { trackOrderByExactInvoice } from "@/lib/server/storefront";

export async function GET(request: Request) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const invoice = searchParams.get("invoice")?.trim() ?? "";

    if (!invoice) {
      return NextResponse.json(
        { ok: false, error: "Masukkan nomor invoice terlebih dahulu." },
        { status: 400 }
      );
    }

    const record = await trackOrderByExactInvoice(invoice);
    if (!record) {
      return NextResponse.json(
        {
          ok: false,
          error: `Transaksi dengan invoice "${invoice.toUpperCase()}" tidak ditemukan. Pastikan nomor invoice lengkap dan benar.`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, transaction: record });
  } catch (error) {
    console.error("[GET /api/orders/track]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal melacak transaksi." },
      { status: 500 }
    );
  }
}
