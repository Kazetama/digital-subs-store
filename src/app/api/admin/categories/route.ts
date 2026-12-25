import { eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import { categories } from "@/db/schema";
import { slugify } from "@/lib/format";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminCategories } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminCategories();
  return NextResponse.json({ ok: true, categories: data });
}

interface CreateCategoryBody {
  readonly name?: unknown;
  readonly slug?: unknown;
  readonly description?: unknown;
  readonly iconKey?: unknown;
  readonly sortOrder?: unknown;
  readonly isActive?: unknown;
}

export async function POST(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as CreateCategoryBody;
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

    if (!name) {
      return NextResponse.json(
        { ok: false, error: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }
    if (!slug) {
      return NextResponse.json(
        { ok: false, error: "Slug kategori tidak valid." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { ok: false, error: `Slug "${slug}" sudah dipakai kategori lain.` },
        { status: 409 }
      );
    }

    const id = `cat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const now = new Date();

    await db.insert(categories).values({
      id,
      slug,
      name,
      description,
      iconKey,
      sortOrder,
      isActive,
      createdAt: now,
      updatedAt: now,
    });

    const updated = await getAdminCategories();
    const created = updated.find((c) => c.id === id);

    return NextResponse.json(
      { ok: true, category: created, categories: updated },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/admin/categories]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan kategori." },
      { status: 500 }
    );
  }
}
