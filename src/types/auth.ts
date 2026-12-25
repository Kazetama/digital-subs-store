export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
  readonly rememberMe: boolean;
}

export interface LoginFieldErrors {
  readonly email?: string;
  readonly password?: string;
  readonly form?: string;
}

export type LoginSubmitStatus = "idle" | "submitting" | "success" | "error";

export type AuthRole = "admin";

export interface AuthSession {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: AuthRole;
  readonly loggedInAt: string;
}

export type AuthResult =
  | { readonly ok: true; readonly session: AuthSession }
  | { readonly ok: false; readonly error: string };
