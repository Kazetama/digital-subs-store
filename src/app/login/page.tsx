import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PageShell } from "@/components/common/page-shell";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { LoginForm } from "@/components/features/auth/login-form";
import { getServerAdminSession } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun subapps untuk mengelola layanan dan transaksi.",
};

async function LoginGate() {
  const session = await getServerAdminSession();
  if (session) {
    redirect("/dashboard");
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <PageShell>
      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6 sm:pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs backdrop-blur-sm transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>

        <ThemeToggle
          variant="outline"
          className="bg-background/80 backdrop-blur-sm"
        />
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <Suspense fallback={<LoginForm />}>
          <LoginGate />
        </Suspense>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 pb-6 text-center text-xs text-muted-foreground">
        <p>&copy; 2026 subapps. All rights reserved.</p>
      </footer>
    </PageShell>
  );
}
