import { and, eq, ne } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { VOUCHER_TYPES, vouchers, type VoucherTypeDb } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminVouchers } from "@/lib/server/admin-data";

interface UpdateVoucherBody {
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateVoucherBody;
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

    const [conflict] = await db
      .select({ id: vouchers.id })
      .from(vouchers)
      .where(and(eq(vouchers.code, code), ne(vouchers.id, id)))
      .limit(1);

    if (conflict) {
      return NextResponse.json(
        { ok: false, error: `Kode voucher "${code}" sudah dipakai.` },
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

    await db
      .update(vouchers)
      .set({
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
        expiresAt:
          expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
        isActive: body.isActive !== false,
        updatedAt: new Date(),
      })
      .where(eq(vouchers.id, id));

    const updated = await getAdminVouchers();
    return NextResponse.json({ ok: true, vouchers: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/vouchers/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui voucher." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    await db.delete(vouchers).where(eq(vouchers.id, id));
    const updated = await getAdminVouchers();
    return NextResponse.json({ ok: true, vouchers: updated });
  } catch (error) {
    console.error("[DELETE /api/admin/vouchers/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus voucher." },
      { status: 500 }
    );
  }
}
