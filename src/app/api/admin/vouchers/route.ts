import { eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import { VOUCHER_TYPES, vouchers, type VoucherTypeDb } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminVouchers } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminVouchers();
  return NextResponse.json({ ok: true, vouchers: data });
}

interface VoucherBody {
  readonly code?: unknown;
  readonly label?: unknown;
  readonly description?: unknown;
  readonly type?: unknown;
  readonly value?: unknown;
  readonly minSubtotal?: unknown;
  readonly minCustomerOrders?: unknown;
  readonly maxUses?: unknown;
  readonly expiresAt?: unknown;
  readonly isActive?: unknown;
}

function isVoucherType(val: unknown): val is VoucherTypeDb {
  return (
    typeof val === "string" && (VOUCHER_TYPES as readonly string[]).includes(val)
  );
}

export async function POST(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as VoucherBody;
    const code =
      typeof body.code === "string"
        ? body.code.trim().toUpperCase().replace(/\s+/g, "")
        : "";
    const label = typeof body.label === "string" ? body.label.trim() : "";
    const type: VoucherTypeDb = isVoucherType(body.type) ? body.type : "percent";
    const value =
      typeof body.value === "number" && Number.isFinite(body.value)
        ? Math.max(1, Math.round(body.value))
        : 0;

    if (!code || !label || value <= 0) {
      return NextResponse.json(
        { ok: false, error: "Kode, label, dan nilai diskon wajib diisi." },
        { status: 400 }
      );
    }

    if (type === "percent" && value > 100) {
      return NextResponse.json(
        { ok: false, error: "Diskon persen maksimal 100%." },
        { status: 400 }
      );
    }

    const [exists] = await db
      .select({ id: vouchers.id })
      .from(vouchers)
      .where(eq(vouchers.code, code))
      .limit(1);

    if (exists) {
      return NextResponse.json(
        { ok: false, error: `Kode voucher "${code}" sudah ada.` },
        { status: 409 }
      );
    }

    const expiresAtStr =
      typeof body.expiresAt === "string" ? body.expiresAt.trim() : "";
    const expiresAt = expiresAtStr ? new Date(`${expiresAtStr}T23:59:59`) : null;

    const maxUses =
      typeof body.maxUses === "number" &&
      Number.isFinite(body.maxUses) &&
      body.maxUses > 0
        ? Math.round(body.maxUses)
        : null;

    const now = new Date();
    await db.insert(vouchers).values({
      id: `vch-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      code,
      label,
      description:
        typeof body.description === "string" ? body.description.trim() : "",
      type,
      value,
      minSubtotal:
        typeof body.minSubtotal === "number" && body.minSubtotal >= 0
          ? Math.round(body.minSubtotal)
          : 0,
      minCustomerOrders:
        typeof body.minCustomerOrders === "number" &&
        body.minCustomerOrders >= 0
          ? Math.round(body.minCustomerOrders)
          : 0,
      maxUses,
      usedCount: 0,
      expiresAt:
        expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
      isActive: body.isActive !== false,
      createdAt: now,
      updatedAt: now,
    });

    const updated = await getAdminVouchers();
    return NextResponse.json({ ok: true, vouchers: updated }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/vouchers]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menambahkan voucher." },
      { status: 500 }
    );
  }
}
