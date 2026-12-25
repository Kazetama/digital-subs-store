import { and, eq, inArray, ne } from "drizzle-orm";
import { NextResponse } from "next/server";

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
import { getAdminProductById } from "@/lib/server/admin-data";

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

interface UpdateProductBody {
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
  return (
    typeof val === "string" &&
    (PACKAGE_GROUPS as readonly string[]).includes(val)
  );
}

function isValidMode(val: unknown): val is FulfillmentModeDb {
  return (
    typeof val === "string" &&
    (FULFILLMENT_MODES as readonly string[]).includes(val)
  );
}

function isValidStockStatus(val: unknown): val is StockStatusDb {
  return (
    typeof val === "string" &&
    (STOCK_STATUSES as readonly string[]).includes(val)
  );
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const { id: productId } = await context.params;
    const [existingProduct] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!existingProduct) {
      return NextResponse.json(
        { ok: false, error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as UpdateProductBody;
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
        { ok: false, error: "Kategori tidak valid." },
        { status: 400 }
      );
    }

    const [slugConflict] = await db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.slug, slug), ne(products.id, productId)))
      .limit(1);

    if (slugConflict) {
      return NextResponse.json(
        {
          ok: false,
          error: `Slug "/produk/${slug}" sudah dipakai produk lain.`,
        },
        { status: 409 }
      );
    }

    const now = new Date();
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
    const soldCount = Number.isFinite(soldRaw)
      ? Math.max(0, Math.round(soldRaw))
      : 0;

    await db
      .update(products)
      .set({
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
        updatedAt: now,
      })
      .where(eq(products.id, productId));

    // Sync packages if provided
    if (Array.isArray(body.packages)) {
      const existingPkgs = await db
        .select({ id: productPackages.id })
        .from(productPackages)
        .where(eq(productPackages.productId, productId));
      const existingPkgIds = new Set(existingPkgs.map((p) => p.id));

      const rawPackages = body.packages as PackagePayload[];
      const keptPkgIds = new Set<string>();
      const clientPkgIdToDbId = new Map<string, string>();

      for (const [idx, pkg] of rawPackages.entries()) {
        const pkgName = typeof pkg.name === "string" ? pkg.name.trim() : "";
        if (!pkgName) continue;

        const price =
          typeof pkg.price === "number" && Number.isFinite(pkg.price)
            ? Math.max(0, Math.round(pkg.price))
            : 0;
        const normalPrice =
          typeof pkg.normalPrice === "number" &&
          Number.isFinite(pkg.normalPrice)
            ? Math.max(price, Math.round(pkg.normalPrice))
            : price;
        const durationDays =
          typeof pkg.durationDays === "number" && pkg.durationDays >= 1
            ? Math.round(pkg.durationDays)
            : 30;
        const group = isValidGroup(pkg.group) ? pkg.group : "Private";
        const fulfillmentMode = isValidMode(pkg.fulfillmentMode)
          ? pkg.fulfillmentMode
          : "manual_invite";
        const manualStock =
          typeof pkg.manualStock === "number" && pkg.manualStock >= 0
            ? Math.round(pkg.manualStock)
            : 0;
        const isActive = pkg.isActive !== false;

        const incomingId = typeof pkg.id === "string" ? pkg.id : "";
        if (incomingId && existingPkgIds.has(incomingId)) {
          keptPkgIds.add(incomingId);
          clientPkgIdToDbId.set(incomingId, incomingId);
          await db
            .update(productPackages)
            .set({
              group,
              name: pkgName,
              durationDays,
              price,
              normalPrice,
              fulfillmentMode,
              manualStock,
              sortOrder: idx + 1,
              isActive,
              updatedAt: now,
            })
            .where(eq(productPackages.id, incomingId));
        } else {
          const newPkgId = `pkg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
          keptPkgIds.add(newPkgId);
          if (incomingId) {
            clientPkgIdToDbId.set(incomingId, newPkgId);
          }
          await db.insert(productPackages).values({
            id: newPkgId,
            productId,
            group,
            name: pkgName,
            durationDays,
            price,
            normalPrice,
            fulfillmentMode,
            manualStock,
            sortOrder: idx + 1,
            isActive,
            createdAt: now,
            updatedAt: now,
          });
        }
      }

      const removedPkgIds = [...existingPkgIds].filter(
        (pkgId) => !keptPkgIds.has(pkgId)
      );
      if (removedPkgIds.length > 0) {
        await db
          .delete(productPackages)
          .where(inArray(productPackages.id, removedPkgIds));
      }

      // Sync digital stocks if provided
      if (Array.isArray(body.stocks)) {
        const currentPkgIds = [...keptPkgIds];
        const existingStocks =
          currentPkgIds.length > 0
            ? await db
                .select({ id: digitalStocks.id })
                .from(digitalStocks)
                .where(inArray(digitalStocks.packageId, currentPkgIds))
            : [];
        const existingStockIds = new Set(existingStocks.map((s) => s.id));
        const keptStockIds = new Set<string>();

        const rawStocks = body.stocks as StockPayload[];
        for (const [idx, stk] of rawStocks.entries()) {
          const credential =
            typeof stk.credential === "string" ? stk.credential.trim() : "";
          const rawPkgId =
            typeof stk.packageId === "string" ? stk.packageId : "";
          const resolvedPkgId =
            clientPkgIdToDbId.get(rawPkgId) ??
            (keptPkgIds.has(rawPkgId) ? rawPkgId : undefined);
          if (!credential || !resolvedPkgId) continue;

          const status = isValidStockStatus(stk.status)
            ? stk.status
            : "available";
          const notes = typeof stk.notes === "string" ? stk.notes.trim() : "";
          const incomingStockId = typeof stk.id === "string" ? stk.id : "";

          if (incomingStockId && existingStockIds.has(incomingStockId)) {
            keptStockIds.add(incomingStockId);
            await db
              .update(digitalStocks)
              .set({
                packageId: resolvedPkgId,
                credentialEncrypted: encryptSecret(credential),
                notes,
                status,
                updatedAt: now,
              })
              .where(eq(digitalStocks.id, incomingStockId));
          } else {
            const newStkId = `stk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
            keptStockIds.add(newStkId);
            await db.insert(digitalStocks).values({
              id: newStkId,
              packageId: resolvedPkgId,
              credentialEncrypted: encryptSecret(credential),
              notes,
              status,
              createdAt: now,
              updatedAt: now,
            });
          }
        }

        const removedStockIds = [...existingStockIds].filter(
          (stkId) => !keptStockIds.has(stkId)
        );
        if (removedStockIds.length > 0) {
          await db
            .delete(digitalStocks)
            .where(inArray(digitalStocks.id, removedStockIds));
        }
      }
    }

    const updated = await getAdminProductById(productId);
    return NextResponse.json({ ok: true, product: updated });
  } catch (error) {
    console.error("[PUT /api/admin/products/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan perubahan produk." },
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
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[DELETE /api/admin/products/[id]]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}
