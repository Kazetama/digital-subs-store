import { connection, NextResponse } from "next/server";

import { getServerAdminSession } from "@/lib/server/auth";

export async function GET() {
  await connection();

  try {
    const session = await getServerAdminSession();
    return NextResponse.json({
      authenticated: session !== null,
      session,
    });
  } catch (error) {
    console.error("[GET /api/auth/session]", error);
    return NextResponse.json(
      { authenticated: false, session: null },
      { status: 500 }
    );
  }
}
