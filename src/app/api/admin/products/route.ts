import { eq } from "drizzle-orm";
import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import {
  categories,
  digitalStocks,
  FULFILLMENT_MODES,
  PACKAGE_GROUPS,
  productPackages,
  products,
  STOCK_STATUSES,
  type FulfillmentModeDb,
  type PackageGroupDb,
  type StockStatusDb,
} from "@/db/schema";
import { encryptSecret } from "@/lib/crypto";
import { slugify } from "@/lib/format";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminProductById, getAdminProducts } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminProducts();
  return NextResponse.json({ ok: true, products: data });
}

interface PackagePayload {
  readonly id?: unknown;
  readonly group?: unknown;
  readonly name?: unknown;
  readonly durationDays?: unknown;
  readonly price?: unknown;
  readonly normalPrice?: unknown;
  readonly fulfillmentMode?: unknown;
  readonly manualStock?: unknown;
  readonly isActive?: unknown;
}

interface StockPayload {
  readonly id?: unknown;
  readonly packageId?: unknown;
  readonly credential?: unknown;
  readonly notes?: unknown;
  readonly status?: unknown;
}

interface SaveProductBody {
  readonly name?: unknown;
  readonly slug?: unknown;
  readonly categoryId?: unknown;
  readonly shortDescription?: unknown;
  readonly fullDescription?: unknown;
  readonly thumbnailUrl?: unknown;
  readonly bannerBgUrl?: unknown;
  readonly isPopular?: unknown;
  readonly popularRank?: unknown;
  readonly rating?: unknown;
  readonly satisfaction?: unknown;
  readonly sold?: unknown;
  readonly isActive?: unknown;
  readonly packages?: unknown;
  readonly stocks?: unknown;
}

function isValidGroup(val: unknown): val is PackageGroupDb {
  return typeof val === "string" && (PACKAGE_GROUPS as readonly string[]).includes(val);
}

function isValidMode(val: unknown): val is FulfillmentModeDb {
  return (
    typeof val === "string" &&
    (FULFILLMENT_MODES as readonly string[]).includes(val)
  );
}

function isValidStockStatus(val: unknown): val is StockStatusDb {
  return typeof val === "string" && (STOCK_STATUSES as readonly string[]).includes(val);
}

export async function POST(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as SaveProductBody;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const slug = slugify(
      typeof body.slug === "string" && body.slug.trim() ? body.slug : name
    );
    const categoryId =
      typeof body.categoryId === "string" ? body.categoryId.trim() : "";

    if (!name || !slug) {
      return NextResponse.json(
        { ok: false, error: "Nama dan slug produk wajib diisi." },
        { status: 400 }
      );
    }

    const [catExists] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!catExists) {
      return NextResponse.json(
        { ok: false, error: "Kategori yang dipilih tidak valid." },
        { status: 400 }
      );
    }

    const [slugConflict] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);

    if (slugConflict) {
      return NextResponse.json(
        {
          ok: false,
          error: `Slug "/produk/${slug}" sudah dipakai produk lain. Gunakan slug berbeda.`,
        },
        { status: 409 }
      );
    }

    const now = new Date();
    const productId = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const isPopular = Boolean(body.isPopular);
    const popularRank =
      isPopular &&
      typeof body.popularRank === "number" &&
      Number.isFinite(body.popularRank) &&
      body.popularRank > 0
        ? Math.round(body.popularRank)
        : null;

    const ratingRaw =
      typeof body.rating === "number"
        ? body.rating
        : typeof body.rating === "string"
          ? Number.parseFloat(body.rating)
          : 5.0;
    const rating = Number.isFinite(ratingRaw)
      ? Math.min(5, Math.max(1, Number(ratingRaw.toFixed(1))))
      : 5.0;

    const satisfactionRaw =
      typeof body.satisfaction === "number" ? body.satisfaction : 98;
    const satisfaction = Number.isFinite(satisfactionRaw)
      ? Math.min(100, Math.max(0, Math.round(satisfactionRaw)))
      : 98;

    const soldRaw = typeof body.sold === "number" ? body.sold : 0;
    const soldCount = Number.isFinite(soldRaw) ? Math.max(0, Math.round(soldRaw)) : 0;

    await db.insert(products).values({
      id: productId,
      slug,
      categoryId,
      name,
      shortDescription:
        typeof body.shortDescription === "string"
          ? body.shortDescription.trim()
          : "",
      fullDescription:
        typeof body.fullDescription === "string"
          ? body.fullDescription.trim()
          : "",
      thumbnailUrl:
        typeof body.thumbnailUrl === "string" ? body.thumbnailUrl.trim() : "",
      bannerBgUrl:
        typeof body.bannerBgUrl === "string" ? body.bannerBgUrl.trim() : "",
      isPopular,
      popularRank,
      rating,
      satisfaction,
      soldCount,
      isActive: body.isActive !== false,
      createdAt: now,
      updatedAt: now,
    });

    const rawPackages = Array.isArray(body.packages)
      ? (body.packages as PackagePayload[])
      : [];
    const clientPkgIdToDbId = new Map<string, string>();

    for (const [idx, pkg] of rawPackages.entries()) {
      const pkgName = typeof pkg.name === "string" ? pkg.name.trim() : "";
      if (!pkgName) continue;
      const clientId = typeof pkg.id === "string" ? pkg.id : `tmp-${idx}`;
      const dbPkgId = `pkg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
      clientPkgIdToDbId.set(clientId, dbPkgId);

      const price =
        typeof pkg.price === "number" && Number.isFinite(pkg.price)
          ? Math.max(0, Math.round(pkg.price))
          : 0;
      const normalPrice =
        typeof pkg.normalPrice === "number" && Number.isFinite(pkg.normalPrice)
          ? Math.max(price, Math.round(pkg.normalPrice))
          : price;

      await db.insert(productPackages).values({
        id: dbPkgId,
        productId,
        group: isValidGroup(pkg.group) ? pkg.group : "Private",
        name: pkgName,
        durationDays:
          typeof pkg.durationDays === "number" && pkg.durationDays >= 1
            ? Math.round(pkg.durationDays)
            : 30,
        price,
        normalPrice,
        fulfillmentMode: isValidMode(pkg.fulfillmentMode)
          ? pkg.fulfillmentMode
          : "manual_invite",
        manualStock:
          typeof pkg.manualStock === "number" && pkg.manualStock >= 0
            ? Math.round(pkg.manualStock)
            : 0,
        sortOrder: idx + 1,
        isActive: pkg.isActive !== false,
        createdAt: now,
        updatedAt: now,
      });
    }

    const rawStocks = Array.isArray(body.stocks)
      ? (body.stocks as StockPayload[])
      : [];

    for (const [idx, stk] of rawStocks.entries()) {
      const credential =
        typeof stk.credential === "string" ? stk.credential.trim() : "";
      const mappedPkgId =
        typeof stk.packageId === "string"
          ? clientPkgIdToDbId.get(stk.packageId)
          : undefined;
      if (!credential || !mappedPkgId) continue;

      await db.insert(digitalStocks).values({
        id: `stk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        packageId: mappedPkgId,
        credentialEncrypted: encryptSecret(credential),
        notes: typeof stk.notes === "string" ? stk.notes.trim() : "",
        status: isValidStockStatus(stk.status) ? stk.status : "available",
        createdAt: now,
        updatedAt: now,
      });
    }

    const created = await getAdminProductById(productId);
    return NextResponse.json({ ok: true, product: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/products]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menambahkan produk baru." },
      { status: 500 }
    );
  }
}
