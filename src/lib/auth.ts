import type { AuthResult, AuthSession, LoginCredentials } from "@/types";

export const DEMO_ADMIN_CREDENTIALS = {
  email: "admin@subapps.id",
  password: "password123",
  name: "Admin subapps",
} as const;

export const AUTH_STORAGE_KEY = "subapps_auth_session";
export const AUTH_CHANGE_EVENT = "subapps-auth-change";

let cachedRaw: string | null = null;
let cachedSession: AuthSession | null = null;

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.email === "string" &&
    typeof candidate.name === "string" &&
    candidate.role === "admin" &&
    typeof candidate.loggedInAt === "string"
  );
}

function readRawSession(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return (
      window.localStorage.getItem(AUTH_STORAGE_KEY) ??
      window.sessionStorage.getItem(AUTH_STORAGE_KEY)
    );
  } catch {
    return null;
  }
}

export function getAuthSessionSnapshot(): AuthSession | null {
  const raw = readRawSession();
  if (raw === cachedRaw) {
    return cachedSession;
  }

  cachedRaw = raw;
  if (!raw) {
    cachedSession = null;
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    cachedSession = isAuthSession(parsed) ? parsed : null;
  } catch {
    cachedSession = null;
  }

  return cachedSession;
}

export function authenticateDemoUser(
  credentials: Pick<LoginCredentials, "email" | "password">
): AuthResult {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  if (
    email === DEMO_ADMIN_CREDENTIALS.email &&
    password === DEMO_ADMIN_CREDENTIALS.password
  ) {
    return {
      ok: true,
      session: {
        email: DEMO_ADMIN_CREDENTIALS.email,
        name: DEMO_ADMIN_CREDENTIALS.name,
        role: "admin",
        loggedInAt: new Date().toISOString(),
      },
    };
  }

  return {
    ok: false,
    error: "Email atau kata sandi salah. Gunakan akun demo untuk masuk.",
  };
}

export function saveAuthSession(
  session: AuthSession,
  rememberMe: boolean
): void {
  if (typeof window === "undefined") {
    return;
  }

  const serialized = JSON.stringify(session);
  try {
    if (rememberMe) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Storage unavailable
  }

  cachedRaw = serialized;
  cachedSession = session;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Storage unavailable
  }

  cachedRaw = null;
  cachedSession = null;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}
