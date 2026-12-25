import { and, asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import {
  customers,
  digitalStocks,
  orders,
  productPackages,
  products,
  vouchers,
} from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminOrderById } from "@/lib/server/admin-data";

interface OrderActionBody {
  readonly action?: unknown;
  readonly adminNotes?: unknown;
  readonly allowWithoutStock?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id: orderId } = await context.params;
    const body = (await request.json()) as OrderActionBody;
    const action = typeof body.action === "string" ? body.action : "";
    const adminNotes =
      typeof body.adminNotes === "string" ? body.adminNotes.trim() : undefined;
    const allowWithoutStock = Boolean(body.allowWithoutStock);

    const [orderRow] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!orderRow) {
      return NextResponse.json(
        { ok: false, error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const now = new Date();

    if (action === "update_notes") {
      await db
        .update(orders)
        .set({
          adminNotes: adminNotes ?? orderRow.adminNotes,
          updatedAt: now,
        })
        .where(eq(orders.id, orderId));

      const updated = await getAdminOrderById(orderId);
      return NextResponse.json({ ok: true, order: updated });
    }

    if (action === "set_processing") {
      await db
        .update(orders)
        .set({
          status: "processing",
          paidAt: orderRow.paidAt ?? now,
          ...(adminNotes !== undefined ? { adminNotes } : {}),
          updatedAt: now,
        })
        .where(eq(orders.id, orderId));

      const updated = await getAdminOrderById(orderId);
      return NextResponse.json({ ok: true, order: updated });
    }

    if (action === "complete") {
      if (orderRow.status === "completed") {
        const current = await getAdminOrderById(orderId);
        return NextResponse.json({ ok: true, order: current });
      }

      if (orderRow.packageId) {
        const [pkgRow] = await db
          .select()
          .from(productPackages)
          .where(eq(productPackages.id, orderRow.packageId))
          .limit(1);

        if (pkgRow) {
          if (pkgRow.fulfillmentMode === "credential_pool") {
            const alreadyAllocated = await db
              .select({ id: digitalStocks.id })
              .from(digitalStocks)
              .where(eq(digitalStocks.orderId, orderId));

            const needed = Math.max(0, orderRow.quantity - alreadyAllocated.length);
            if (needed > 0) {
              const availableRows = await db
                .select({ id: digitalStocks.id })
                .from(digitalStocks)
                .where(
                  and(
                    eq(digitalStocks.packageId, pkgRow.id),
                    eq(digitalStocks.status, "available")
                  )
                )
                .orderBy(asc(digitalStocks.createdAt))
                .limit(needed);

              if (availableRows.length < needed && !allowWithoutStock) {
                return NextResponse.json(
                  {
                    ok: false,
                    code: "INSUFFICIENT_STOCK",
                    error: `Stok akun tersedia untuk paket ini hanya ${availableRows.length} (dibutuhkan ${needed}). Tambah stok dulu atau klik "Selesaikan Tanpa Potong Stok".`,
                  },
                  { status: 409 }
                );
              }

              for (const row of availableRows) {
                await db
                  .update(digitalStocks)
                  .set({
                    status: "sold",
                    orderId,
                    soldAt: now,
                    updatedAt: now,
                  })
                  .where(eq(digitalStocks.id, row.id));
              }
            }
          } else {
            const nextManual = Math.max(0, pkgRow.manualStock - orderRow.quantity);
            await db
              .update(productPackages)
              .set({ manualStock: nextManual, updatedAt: now })
              .where(eq(productPackages.id, pkgRow.id));
          }
        }
      }

      await db
        .update(orders)
        .set({
          status: "completed",
          paidAt: orderRow.paidAt ?? now,
          completedAt: now,
          ...(adminNotes !== undefined ? { adminNotes } : {}),
          updatedAt: now,
        })
        .where(eq(orders.id, orderId));

      if (orderRow.customerId) {
        await db
          .update(customers)
          .set({
            successfulOrdersCount: sql`${customers.successfulOrdersCount} + 1`,
            totalSpent: sql`${customers.totalSpent} + ${orderRow.total}`,
            lastOrderAt: now,
            updatedAt: now,
          })
          .where(eq(customers.id, orderRow.customerId));
      }

      if (orderRow.productId) {
        await db
          .update(products)
          .set({
            soldCount: sql`${products.soldCount} + ${orderRow.quantity}`,
            updatedAt: now,
          })
          .where(eq(products.id, orderRow.productId));
      }

      if (orderRow.voucherId) {
        await db
          .update(vouchers)
          .set({
            usedCount: sql`${vouchers.usedCount} + 1`,
            updatedAt: now,
          })
          .where(eq(vouchers.id, orderRow.voucherId));
      }

      const updated = await getAdminOrderById(orderId);
      return NextResponse.json({ ok: true, order: updated });
    }

    if (action === "cancel") {
      // Kembalikan stok yang teralokasi ke available
      await db
        .update(digitalStocks)
        .set({
          status: "available",
          orderId: null,
          soldAt: null,
          reservedUntil: null,
          updatedAt: now,
        })
        .where(eq(digitalStocks.orderId, orderId));

      if (orderRow.status === "completed") {
        if (orderRow.packageId) {
          const [pkgRow] = await db
            .select()
            .from(productPackages)
            .where(eq(productPackages.id, orderRow.packageId))
            .limit(1);
          if (pkgRow && pkgRow.fulfillmentMode === "manual_invite") {
            await db
              .update(productPackages)
              .set({
                manualStock: pkgRow.manualStock + orderRow.quantity,
                updatedAt: now,
              })
              .where(eq(productPackages.id, pkgRow.id));
          }
        }

        if (orderRow.customerId) {
          await db
            .update(customers)
            .set({
              successfulOrdersCount: sql`max(0, ${customers.successfulOrdersCount} - 1)`,
              totalSpent: sql`max(0, ${customers.totalSpent} - ${orderRow.total})`,
              updatedAt: now,
            })
            .where(eq(customers.id, orderRow.customerId));
        }

        if (orderRow.productId) {
          await db
            .update(products)
            .set({
              soldCount: sql`max(0, ${products.soldCount} - ${orderRow.quantity})`,
              updatedAt: now,
            })
            .where(eq(products.id, orderRow.productId));
        }
      }

      await db
        .update(orders)
        .set({
          status: "cancelled",
          ...(adminNotes !== undefined ? { adminNotes } : {}),
          updatedAt: now,
        })
        .where(eq(orders.id, orderId));

      const updated = await getAdminOrderById(orderId);
      return NextResponse.json({ ok: true, order: updated });
    }

    return NextResponse.json(
      { ok: false, error: "Aksi pesanan tidak dikenali." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[PATCH /api/admin/orders/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui status pesanan." },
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
    await db
      .update(digitalStocks)
      .set({ status: "available", orderId: null, soldAt: null })
      .where(eq(digitalStocks.orderId, id));
    await db.delete(orders).where(eq(orders.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[DELETE /api/admin/orders/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus pesanan." },
      { status: 500 }
    );
  }
}
