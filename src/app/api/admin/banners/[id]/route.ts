import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { banners } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminBanners } from "@/lib/server/admin-data";

interface UpdateBannerBody {
  readonly title?: unknown;
  readonly subtitle?: unknown;
  readonly imageUrl?: unknown;
  readonly linkUrl?: unknown;
  readonly accentClass?: unknown;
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
    const body = (await request.json()) as UpdateBannerBody;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Judul banner wajib diisi." },
        { status: 400 }
      );
    }

    await db
      .update(banners)
      .set({
        title,
        subtitle: typeof body.subtitle === "string" ? body.subtitle.trim() : "",
        imageUrl: typeof body.imageUrl === "string" ? body.imageUrl.trim() : "",
        linkUrl: typeof body.linkUrl === "string" ? body.linkUrl.trim() : "",
        accentClass:
          typeof body.accentClass === "string" && body.accentClass.trim()
            ? body.accentClass.trim()
            : "from-violet-500/12 via-indigo-500/5 to-transparent",
        sortOrder:
          typeof body.sortOrder === "number" && body.sortOrder >= 1
            ? Math.round(body.sortOrder)
            : 1,
        isActive: body.isActive !== false,
        updatedAt: new Date(),
      })
      .where(eq(banners.id, id));

    const updated = await getAdminBanners();
    return NextResponse.json({ ok: true, banners: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/banners/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui banner." },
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
    await db.delete(banners).where(eq(banners.id, id));
    const updated = await getAdminBanners();
    return NextResponse.json({ ok: true, banners: updated });
  } catch (error) {
    console.error("[DELETE /api/admin/banners/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus banner." },
      { status: 500 }
    );
  }
}
