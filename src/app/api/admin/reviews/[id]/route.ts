import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { reviews } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminReviews } from "@/lib/server/admin-data";

interface UpdateReviewBody {
  readonly isFeatured?: unknown;
  readonly isVisible?: unknown;
  readonly comment?: unknown;
  readonly rating?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateReviewBody;

    await db
      .update(reviews)
      .set({
        ...(typeof body.isFeatured === "boolean"
          ? { isFeatured: body.isFeatured }
          : {}),
        ...(typeof body.isVisible === "boolean"
          ? { isVisible: body.isVisible }
          : {}),
        ...(typeof body.comment === "string" && body.comment.trim()
          ? { comment: body.comment.trim() }
          : {}),
        ...(typeof body.rating === "number" && Number.isFinite(body.rating)
          ? { rating: Math.min(5, Math.max(1, Math.round(body.rating))) }
          : {}),
      })
      .where(eq(reviews.id, id));

    const updated = await getAdminReviews();
    return NextResponse.json({ ok: true, reviews: updated });
  } catch (error) {
    console.error("[PATCH /api/admin/reviews/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui ulasan." },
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
    await db.delete(reviews).where(eq(reviews.id, id));
    const updated = await getAdminReviews();
    return NextResponse.json({ ok: true, reviews: updated });
  } catch (error) {
    console.error("[DELETE /api/admin/reviews/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus ulasan." },
      { status: 500 }
    );
  }
}
