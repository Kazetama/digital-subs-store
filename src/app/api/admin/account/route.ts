import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { adminUsers } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { requireAdminApiSession } from "@/lib/server/admin-api";
import { isValidEmail, MIN_PASSWORD_LENGTH } from "@/lib/validators";

interface UpdateAccountBody {
  readonly name?: unknown;
  readonly email?: unknown;
  readonly currentPassword?: unknown;
  readonly newPassword?: unknown;
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as UpdateAccountBody;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    const [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, auth.session.id))
      .limit(1);

    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Akun admin tidak ditemukan." },
        { status: 404 }
      );
    }

    const updates: {
      name?: string;
      email?: string;
      passwordHash?: string;
      updatedAt: Date;
    } = { updatedAt: new Date() };

    if (name) {
      updates.name = name;
    }

    if (email && email !== user.email) {
      if (!isValidEmail(email)) {
        return NextResponse.json(
          { ok: false, error: "Format email tidak valid." },
          { status: 400 }
        );
      }
      updates.email = email;
    }

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          {
            ok: false,
            error: "Masukkan kata sandi lama untuk mengubah kata sandi.",
          },
          { status: 400 }
        );
      }
      if (!verifyPassword(currentPassword, user.passwordHash)) {
        return NextResponse.json(
          { ok: false, error: "Kata sandi lama tidak sesuai." },
          { status: 400 }
        );
      }
      if (newPassword.length < MIN_PASSWORD_LENGTH) {
        return NextResponse.json(
          {
            ok: false,
            error: `Kata sandi baru minimal ${MIN_PASSWORD_LENGTH} karakter.`,
          },
          { status: 400 }
        );
      }
      updates.passwordHash = hashPassword(newPassword);
    }

    await db
      .update(adminUsers)
      .set(updates)
      .where(eq(adminUsers.id, user.id));

    return NextResponse.json({
      ok: true,
      message: newPassword
        ? "Profil & kata sandi admin berhasil diperbarui."
        : "Profil admin berhasil diperbarui.",
    });
  } catch (error) {
    console.error("[PATCH /api/admin/account]", error);
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui akun admin." },
      { status: 500 }
    );
  }
}
