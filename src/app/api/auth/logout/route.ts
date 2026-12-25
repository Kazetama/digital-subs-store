import { NextResponse } from "next/server";

import { destroyAdminSessionCookie } from "@/lib/server/auth";

export async function POST() {
  try {
    await destroyAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[POST /api/auth/logout]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal keluar dari sesi." },
      { status: 500 }
    );
  }
}
