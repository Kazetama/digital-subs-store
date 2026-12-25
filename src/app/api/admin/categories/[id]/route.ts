import { and, eq, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { slugify } from "@/lib/format";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminCategories } from "@/lib/server/admin-data";

interface UpdateCategoryBody {
  readonly name?: unknown;
  readonly slug?: unknown;
  readonly description?: unknown;
  readonly iconKey?: unknown;
  readonly sortOrder?: unknown;
  readonly isActive?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateCategoryBody;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
    const slug = slugify(rawSlug || name);
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const iconKey =
      typeof body.iconKey === "string" && body.iconKey.trim()
        ? body.iconKey.trim()
        : "grid";
    const sortOrder =
      typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder)
        ? Math.max(1, Math.round(body.sortOrder))
        : 1;
    const isActive = body.isActive !== false;

    if (!name || !slug) {
      return NextResponse.json(
        { ok: false, error: "Nama dan slug kategori wajib valid." },
        { status: 400 }
      );
    }

    const [conflict] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.slug, slug), ne(categories.id, id)))
      .limit(1);

    if (conflict) {
      return NextResponse.json(
        { ok: false, error: `Slug "${slug}" sudah dipakai kategori lain.` },
        { status: 409 }
      );
    }

    await db
      .update(categories)
      .set({
        name,
        slug,
        description,
        iconKey,
        sortOrder,
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(categories.id, id));

    const updated = await getAdminCategories();
    return NextResponse.json({ ok: true, categories: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/categories/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui kategori." },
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
    const [countRow] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.categoryId, id));

    const usedCount = Number(countRow?.count ?? 0);
    if (usedCount > 0) {
      return NextResponse.json(
        {
          ok: false,
          error: `Kategori masih digunakan oleh ${usedCount} produk. Pindahkan produknya dulu sebelum menghapus kategori.`,
        },
        { status: 409 }
      );
    }

    await db.delete(categories).where(eq(categories.id, id));
    const updated = await getAdminCategories();
    return NextResponse.json({ ok: true, categories: updated });
  } catch (error) {
    console.error("[DELETE /api/admin/categories/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus kategori." },
      { status: 500 }
    );
  }
}
