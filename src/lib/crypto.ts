import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const SCRYPT_KEY_LEN = 64;
const AES_ALGO = "aes-256-gcm";
const AES_IV_LEN = 12;

function resolveEncryptionKey(): Buffer {
  const envKey = process.env.STOCK_ENCRYPTION_KEY?.trim();

  if (envKey) {
    if (/^[0-9a-fA-F]{64}$/.test(envKey)) {
      return Buffer.from(envKey, "hex");
    }
    return createHash("sha256").update(envKey).digest();
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "STOCK_ENCRYPTION_KEY wajib diatur di environment production untuk enkripsi kredensial stok digital."
    );
  }

  return createHash("sha256")
    .update("subapps-local-dev-fallback-key-change-me")
    .digest();
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEY_LEN).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const salt = parts[1];
  const expectedHex = parts[2];
  if (!salt || !expectedHex) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const derivedBuf = scryptSync(password, salt, expectedBuf.length);

  if (expectedBuf.length !== derivedBuf.length) {
    return false;
  }

  return timingSafeEqual(expectedBuf, derivedBuf);
}

export function encryptSecret(plaintext: string): string {
  const key = resolveEncryptionKey();
  const iv = randomBytes(AES_IV_LEN);
  const cipher = createCipheriv(AES_ALGO, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return `v1$${iv.toString("hex")}$${authTag.toString("hex")}$${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string): string {
  const parts = payload.split("$");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Format ciphertext kredensial tidak valid.");
  }

  const [, ivHex, tagHex, dataHex] = parts;
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Komponen ciphertext kredensial tidak lengkap.");
  }

  const key = resolveEncryptionKey();
  const decipher = createDecipheriv(AES_ALGO, key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
