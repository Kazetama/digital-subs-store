import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import { reviews } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminReviews } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminReviews();
  return NextResponse.json({ ok: true, reviews: data });
}

interface ReviewBody {
  readonly productId?: unknown;
  readonly productLabel?: unknown;
  readonly authorName?: unknown;
  readonly rating?: unknown;
  readonly comment?: unknown;
  readonly isFeatured?: unknown;
  readonly isVisible?: unknown;
}

export async function POST(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as ReviewBody;
    const productLabel =
      typeof body.productLabel === "string" ? body.productLabel.trim() : "";
    const authorName =
      typeof body.authorName === "string" ? body.authorName.trim() : "";
    const comment =
      typeof body.comment === "string" ? body.comment.trim() : "";
    const rating =
      typeof body.rating === "number" && Number.isFinite(body.rating)
        ? Math.min(5, Math.max(1, Math.round(body.rating)))
        : 5;

    if (!productLabel || !authorName || !comment) {
      return NextResponse.json(
        { ok: false, error: "Nama produk, penulis, dan isi ulasan wajib diisi." },
        { status: 400 }
      );
    }

    const authorInitial = authorName.charAt(0).toUpperCase() || "P";

    await db.insert(reviews).values({
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      productId:
        typeof body.productId === "string" && body.productId.trim()
          ? body.productId.trim()
          : null,
      productLabel: productLabel.toUpperCase(),
      authorName,
      authorInitial,
      rating,
      comment,
      isFeatured: body.isFeatured !== false,
      isVisible: body.isVisible !== false,
      createdAt: new Date(),
    });

    const updated = await getAdminReviews();
    return NextResponse.json({ ok: true, reviews: updated }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/reviews]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menambahkan ulasan." },
      { status: 500 }
    );
  }
}
