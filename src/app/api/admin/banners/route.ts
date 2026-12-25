import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import { banners } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminBanners } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminBanners();
  return NextResponse.json({ ok: true, banners: data });
}

interface BannerBody {
  readonly title?: unknown;
  readonly subtitle?: unknown;
  readonly imageUrl?: unknown;
  readonly linkUrl?: unknown;
  readonly accentClass?: unknown;
  readonly sortOrder?: unknown;
  readonly isActive?: unknown;
}

export async function POST(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as BannerBody;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { ok: false, error: "Judul banner wajib diisi." },
        { status: 400 }
      );
    }

    const now = new Date();
    await db.insert(banners).values({
      id: `banner-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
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
      createdAt: now,
      updatedAt: now,
    });

    const updated = await getAdminBanners();
    return NextResponse.json({ ok: true, banners: updated }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/banners]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menambahkan banner." },
      { status: 500 }
    );
  }
}
