import "server-only";

import { and, eq, gt, lt } from "drizzle-orm";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { adminSessions, adminUsers } from "@/db/schema";
import {
  generateSessionToken,
  hashSessionToken,
  verifyPassword,
} from "@/lib/crypto";
import type { AuthSession } from "@/types";

export const ADMIN_SESSION_COOKIE_NAME = "subapps_admin_session";
const SHORT_SESSION_SECONDS = 60 * 60 * 24; // 24 jam
const REMEMBER_SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 hari

export interface AuthenticatedAdminUser {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: "admin";
}

export async function authenticateAdminFromDb(
  emailInput: string,
  passwordInput: string
): Promise<AuthenticatedAdminUser | null> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !passwordInput) {
    return null;
  }

  const [user] = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      passwordHash: adminUsers.passwordHash,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
    })
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  if (!user || !user.isActive) {
    return null;
  }

  const valid = verifyPassword(passwordInput, user.passwordHash);
  if (!valid) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

export async function createAdminSessionCookie(
  user: AuthenticatedAdminUser,
  rememberMe: boolean
): Promise<AuthSession> {
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const maxAgeSeconds = rememberMe
    ? REMEMBER_SESSION_SECONDS
    : SHORT_SESSION_SECONDS;
  const expiresAt = new Date(now.getTime() + maxAgeSeconds * 1000);

  // Bersihkan sesi yang sudah kedaluwarsa secara ringan
  await db
    .delete(adminSessions)
    .where(lt(adminSessions.expiresAt, now));

  await db.insert(adminSessions).values({
    id: tokenHash,
    userId: user.id,
    expiresAt,
    createdAt: now,
  });

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge: maxAgeSeconds } : {}),
  });

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    loggedInAt: now.toISOString(),
  };
}

export async function destroyAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await db.delete(adminSessions).where(eq(adminSessions.id, tokenHash));
  }

  cookieStore.set(ADMIN_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getServerAdminSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;

  if (!rawToken) {
    return null;
  }

  await io();
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();

  const [row] = await db
    .select({
      userId: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
      createdAt: adminSessions.createdAt,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.id, tokenHash),
        gt(adminSessions.expiresAt, now)
      )
    )
    .limit(1);

  if (!row || !row.isActive) {
    return null;
  }

  return {
    id: row.userId,
    email: row.email,
    name: row.name,
    role: row.role,
    loggedInAt: row.createdAt.toISOString(),
  };
}

export async function requireAdminSession(): Promise<AuthSession> {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}
