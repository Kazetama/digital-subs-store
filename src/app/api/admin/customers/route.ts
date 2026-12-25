import { connection, NextResponse } from "next/server";

import { requireAdminApiSession } from "@/lib/server/admin-api";
import { getAdminCustomers } from "@/lib/server/admin-data";

export async function GET() {
  await connection();
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const data = await getAdminCustomers();
  return NextResponse.json({ ok: true, customers: data });
}
