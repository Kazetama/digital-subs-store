import { eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import { storeSettings } from "@/db/schema";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminStoreSettings } from "@/lib/server/admin-data";
import { sanitizePhoneInput } from "@/lib/validators";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const settings = await getAdminStoreSettings();
  return NextResponse.json({ ok: true, settings });
}

interface UpdateSettingsBody {
  readonly storeName?: unknown;
  readonly tagline?: unknown;
  readonly adminWhatsappNumber?: unknown;
  readonly adminWhatsappDisplay?: unknown;
  readonly qrisImageUrl?: unknown;
  readonly csHours?: unknown;
  readonly loyaltyMinOrders?: unknown;
  readonly loyaltyDiscountPercent?: unknown;
}

export async function PUT(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as UpdateSettingsBody;
    const storeName =
      typeof body.storeName === "string" && body.storeName.trim()
        ? body.storeName.trim()
        : "subapps";
    const tagline =
      typeof body.tagline === "string" ? body.tagline.trim() : "";

    const waDigits = sanitizePhoneInput(
      typeof body.adminWhatsappNumber === "string"
        ? body.adminWhatsappNumber
        : ""
    );
    const normalizedWa = waDigits.startsWith("0")
      ? `62${waDigits.slice(1)}`
      : waDigits.startsWith("62")
        ? waDigits
        : waDigits
          ? `62${waDigits}`
          : "62881038266245";

    const adminWhatsappDisplay =
      typeof body.adminWhatsappDisplay === "string" &&
      body.adminWhatsappDisplay.trim()
        ? body.adminWhatsappDisplay.trim()
        : `+${normalizedWa}`;

    const qrisImageUrl =
      typeof body.qrisImageUrl === "string" ? body.qrisImageUrl.trim() : "";
    const csHours =
      typeof body.csHours === "string" && body.csHours.trim()
        ? body.csHours.trim()
        : "08:00 - 21:00 WIB";
    const loyaltyMinOrders =
      typeof body.loyaltyMinOrders === "number" &&
      Number.isFinite(body.loyaltyMinOrders)
        ? Math.max(1, Math.round(body.loyaltyMinOrders))
        : 3;
    const loyaltyDiscountPercent =
      typeof body.loyaltyDiscountPercent === "number" &&
      Number.isFinite(body.loyaltyDiscountPercent)
        ? Math.min(90, Math.max(0, Math.round(body.loyaltyDiscountPercent)))
        : 5;

    const now = new Date();
    const [existing] = await db
      .select({ id: storeSettings.id })
      .from(storeSettings)
      .where(eq(storeSettings.id, "default"))
      .limit(1);

    if (existing) {
      await db
        .update(storeSettings)
        .set({
          storeName,
          tagline,
          adminWhatsappNumber: normalizedWa,
          adminWhatsappDisplay,
          qrisImageUrl,
          csHours,
          loyaltyMinOrders,
          loyaltyDiscountPercent,
          updatedAt: now,
        })
        .where(eq(storeSettings.id, "default"));
    } else {
      await db.insert(storeSettings).values({
        id: "default",
        storeName,
        tagline,
        adminWhatsappNumber: normalizedWa,
        adminWhatsappDisplay,
        qrisImageUrl,
        csHours,
        loyaltyMinOrders,
        loyaltyDiscountPercent,
        updatedAt: now,
      });
    }

    const updated = await getAdminStoreSettings();
    return NextResponse.json({ ok: true, settings: updated });
  } catch (error) {
    console.error("[PUT /api/admin/settings]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan pengaturan toko." },
      { status: 500 }
    );
  }
}
