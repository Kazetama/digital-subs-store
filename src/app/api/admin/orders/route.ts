import { connection, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminOrders } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminOrders();
  return NextResponse.json({ ok: true, orders: data });
}
