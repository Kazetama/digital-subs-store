import { NextResponse } from "next/server";

import {
  authenticateAdminFromDb,
  createAdminSessionCookie,
} from "@/lib/server/auth";
import { hasFieldErrors, validateLoginCredentials } from "@/lib/validators";

interface LoginRequestBody {
  readonly email?: unknown;
  readonly password?: unknown;
  readonly rememberMe?: unknown;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginRequestBody;
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";
    const rememberMe = Boolean(body.rememberMe);

    const validationErrors = validateLoginCredentials({ email, password });
    if (hasFieldErrors(validationErrors)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            validationErrors.email ??
            validationErrors.password ??
            "Data login tidak valid.",
          fieldErrors: validationErrors,
        },
        { status: 400 }
      );
    }

    const user = await authenticateAdminFromDb(email, password);
    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          error: "Email atau kata sandi salah.",
        },
        { status: 401 }
      );
    }

    const session = await createAdminSessionCookie(user, rememberMe);

    return NextResponse.json({
      ok: true,
      session,
    });
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Terjadi kesalahan saat memproses login. Coba lagi sebentar.",
      },
      { status: 500 }
    );
  }
}
