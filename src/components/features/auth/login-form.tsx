"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { BrandLogo } from "@/components/common/brand-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useIsMounted } from "@/hooks/use-is-mounted";
import {
  authenticateDemoUser,
  DEMO_ADMIN_CREDENTIALS,
  saveAuthSession,
} from "@/lib/auth";
import { hasFieldErrors, validateLoginCredentials } from "@/lib/validators";
import type {
  LoginCredentials,
  LoginFieldErrors,
  LoginSubmitStatus,
} from "@/types";

export function LoginForm() {
  const router = useRouter();
  const mounted = useIsMounted();
  const session = useAuthSession();

  const [credentials, setCredentials] = React.useState<LoginCredentials>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = React.useState<LoginFieldErrors>({});
  const [status, setStatus] = React.useState<LoginSubmitStatus>("idle");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showResetDialog, setShowResetDialog] = React.useState(false);
  const submitTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (mounted && session) {
      router.replace("/dashboard");
    }
  }, [mounted, session, router]);

  React.useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  const handleFillDemo = () => {
    setCredentials((prev) => ({
      ...prev,
      email: DEMO_ADMIN_CREDENTIALS.email,
      password: DEMO_ADMIN_CREDENTIALS.password,
    }));
    setErrors({});
    setStatus("idle");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateLoginCredentials({
      email: credentials.email,
      password: credentials.password,
    });

    if (hasFieldErrors(validationErrors)) {
      setErrors(validationErrors);
      setStatus("error");
      return;
    }

    setErrors({});
    setStatus("submitting");

    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
    }

    submitTimerRef.current = window.setTimeout(() => {
      const result = authenticateDemoUser({
        email: credentials.email,
        password: credentials.password,
      });

      if (!result.ok) {
        setErrors({ form: result.error });
        setStatus("error");
        return;
      }

      saveAuthSession(result.session, credentials.rememberMe);
      setStatus("success");
      router.replace("/dashboard");
    }, 450);
  };

  return (
    <>
      <Card className="w-full max-w-md rounded-3xl border border-border/70 bg-card/85 shadow-lg backdrop-blur-xl">
        <CardHeader className="items-center space-y-3 pt-7 pb-4 text-center">
          <BrandLogo />
          <Badge
            variant="secondary"
            className="gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
          >
            <Lock className="size-3" />
            <span>Akses Akun</span>
          </Badge>
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold tracking-tight sm:text-2xl">
              Masuk ke subapps
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Masukkan email dan kata sandi Anda untuk mengakses dashboard.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 px-6 pb-7">
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-foreground"
              >
                Email
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={credentials.email}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCredentials((prev) => ({ ...prev, email: value }));
                    if (errors.email || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        email: undefined,
                        form: undefined,
                      }));
                    }
                    if (status !== "idle") setStatus("idle");
                  }}
                  placeholder="admin@subapps.id"
                  aria-invalid={Boolean(errors.email)}
                  className="h-11 rounded-xl bg-background/80 pl-10 text-sm"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-foreground"
              >
                Kata Sandi
              </label>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={credentials.password}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCredentials((prev) => ({ ...prev, password: value }));
                    if (errors.password || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        password: undefined,
                        form: undefined,
                      }));
                    }
                    if (status !== "idle") setStatus("idle");
                  }}
                  placeholder="Masukkan kata sandi"
                  aria-invalid={Boolean(errors.password)}
                  className="h-11 rounded-xl bg-background/80 pr-10 pl-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute right-3 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password}</p>
              )}
            </div>

            {/* Remember me + Forgot password */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground select-none hover:text-foreground">
                <input
                  type="checkbox"
                  checked={credentials.rememberMe}
                  onChange={(e) =>
                    setCredentials((prev) => ({
                      ...prev,
                      rememberMe: e.target.checked,
                    }))
                  }
                  className="size-4 rounded border-border accent-primary"
                />
                <span>Ingat saya</span>
              </label>

              <button
                type="button"
                onClick={() => setShowResetDialog(true)}
                className="cursor-pointer font-medium text-primary hover:underline"
              >
                Lupa kata sandi?
              </button>
            </div>

            {/* Form-level Error Banner */}
            {errors.form && (
              <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span>{errors.form}</span>
              </div>
            )}

            {/* Success Banner */}
            {status === "success" && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>Login berhasil! Mengarahkan ke dashboard...</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={status === "submitting"}
              className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <LogIn className="size-4" />
                  <span>Masuk</span>
                </>
              )}
            </Button>
          </form>

          <Separator />

          {/* Closed-access Notice + Temporary Demo Helper */}
          <div className="space-y-2.5 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs leading-relaxed text-muted-foreground">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                Pendaftaran akun baru tidak dibuka untuk umum. Hubungi
                administrator subapps jika Anda memerlukan akses.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2">
              <span className="font-mono text-[11px] text-foreground/80">
                Akun sementara: {DEMO_ADMIN_CREDENTIALS.email} /{" "}
                {DEMO_ADMIN_CREDENTIALS.password}
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleFillDemo}
                className="rounded-full px-2.5 text-[11px]"
              >
                Isi Otomatis
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forgot Password Info Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Pemulihan Kata Sandi</DialogTitle>
            <DialogDescription>
              Akses akun subapps dikelola secara internal tanpa registrasi
              publik.
            </DialogDescription>
          </DialogHeader>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Silakan hubungi administrator atau tim operasional subapps dengan
            menyertakan email akun Anda untuk melakukan reset kata sandi.
          </p>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => setShowResetDialog(false)}
              className="w-full rounded-full sm:w-auto"
            >
              Mengerti
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
