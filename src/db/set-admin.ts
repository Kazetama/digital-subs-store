import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

import { eq } from "drizzle-orm";

import { hashPassword } from "../lib/crypto";
import { isValidEmail, MIN_PASSWORD_LENGTH } from "../lib/validators";
import { getDb, getLibsqlClient } from "./client";
import { adminUsers } from "./schema";

async function run() {
  const [, , emailArg, passwordArg, ...nameParts] = process.argv;

  if (!emailArg || !passwordArg) {
    console.error(
      'Cara pakai: npm run db:set-admin -- <email> <password> ["Nama Admin"]'
    );
    process.exitCode = 1;
    return;
  }

  const email = emailArg.trim().toLowerCase();
  const password = passwordArg;
  const name = nameParts.join(" ").trim() || "Admin subapps";

  if (!isValidEmail(email)) {
    console.error("Format email tidak valid.");
    process.exitCode = 1;
    return;
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`Password minimal ${MIN_PASSWORD_LENGTH} karakter.`);
    process.exitCode = 1;
    return;
  }

  const db = getDb();
  const passwordHash = hashPassword(password);
  const now = new Date();

  const [existing] = await db
    .select({ id: adminUsers.id })
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .limit(1);

  if (existing) {
    await db
      .update(adminUsers)
      .set({
        passwordHash,
        ...(nameParts.length > 0 ? { name } : {}),
        isActive: true,
        updatedAt: now,
      })
      .where(eq(adminUsers.id, existing.id));
    console.log(`[set-admin] Password admin diperbarui untuk: ${email}`);
  } else {
    await db.insert(adminUsers).values({
      id: `admin-${Date.now()}`,
      email,
      name,
      passwordHash,
      role: "admin",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
    console.log(`[set-admin] Akun admin baru ditambahkan di Turso: ${email}`);
  }
}

run()
  .catch((err) => {
    console.error("[set-admin] Gagal:", err);
    process.exitCode = 1;
  })
  .finally(() => {
    getLibsqlClient().close();
  });
