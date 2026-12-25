import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { customers } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminCustomers } from "@/lib/server/admin-data";
import { formatIndonesianPhone } from "@/lib/validators";

interface UpdateCustomerBody {
  readonly name?: unknown;
  readonly whatsapp?: unknown;
  readonly notes?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateCustomerBody;
    const name =
      typeof body.name === "string" ? body.name.trim() || null : undefined;
    const rawWa = typeof body.whatsapp === "string" ? body.whatsapp.trim() : undefined;
    const whatsapp =
      rawWa !== undefined ? (rawWa ? formatIndonesianPhone(rawWa) : null) : undefined;
    const notes = typeof body.notes === "string" ? body.notes.trim() : undefined;

    await db
      .update(customers)
      .set({
        ...(name !== undefined ? { name } : {}),
        ...(whatsapp !== undefined ? { whatsapp } : {}),
        ...(notes !== undefined ? { notes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(customers.id, id));

    const updated = await getAdminCustomers();
    return NextResponse.json({ ok: true, customers: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/customers/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui data pelanggan." },
      { status: 500 }
    );
  }
}
