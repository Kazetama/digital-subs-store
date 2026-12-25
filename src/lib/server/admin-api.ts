import "server-only";

import { NextResponse } from "next/server";

import { getServerAdminSession } from "@/lib/server/auth";
import type { AuthSession } from "@/types";

export async function requireAdminApiSession(): Promise<
  | { readonly ok: true; readonly session: AuthSession }
  | { readonly ok: false; readonly response: NextResponse }
> {
  const session = await getServerAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Sesi admin tidak valid. Silakan masuk kembali." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, session };
}
