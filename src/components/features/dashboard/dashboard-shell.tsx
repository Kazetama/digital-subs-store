"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  FolderKanban,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  ReceiptText,
  Settings,
  TicketPercent,
  Users,
} from "lucide-react";

import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AuthSession } from "@/types";

interface SidebarNavItem {
  readonly href: string;
  readonly label: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly exact?: boolean;
  readonly badgeCount?: number;
}

interface SidebarSection {
  readonly title: string;
  readonly items: readonly SidebarNavItem[];
}

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Ringkasan Operasional",
  "/dashboard/pesanan": "Pesanan & Transaksi",
  "/dashboard/produk": "Produk, Paket & Stok Akun",
  "/dashboard/kategori": "Kelola Kategori",
  "/dashboard/pelanggan": "Pelanggan & Loyalti",
  "/dashboard/voucher": "Voucher Promo",
  "/dashboard/konten": "Banner Beranda & Ulasan",
  "/dashboard/pengaturan": "Pengaturan Toko, QRIS & Akun",
};

export function DashboardSkeleton() {
  return (
    <div className="relative z-10 flex min-h-screen w-full flex-1">
      <aside className="hidden w-64 shrink-0 border-r border-border/60 bg-card/70 p-4 lg:flex lg:flex-col lg:gap-4">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="h-px w-full" />
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-9 w-full rounded-xl" />
          ))}
        </div>
      </aside>
      <div className="flex-1 space-y-6 p-4 sm:p-6">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

interface SidebarContentProps {
  readonly pathname: string;
  readonly sessionName: string;
  readonly sessionEmail: string;
  readonly pendingOrdersCount: number;
  readonly isLoggingOut: boolean;
  readonly onNavigate?: () => void;
  readonly onLogout: () => void;
}

function SidebarContent({
  pathname,
  sessionName,
  sessionEmail,
  pendingOrdersCount,
  isLoggingOut,
  onNavigate,
  onLogout,
}: SidebarContentProps) {
  const sections: readonly SidebarSection[] = [
    {
      title: "Operasional",
      items: [
        {
          href: "/dashboard",
          label: "Ringkasan",
          icon: LayoutDashboard,
          exact: true,
        },
        {
          href: "/dashboard/pesanan",
          label: "Pesanan & Transaksi",
          icon: ReceiptText,
          badgeCount: pendingOrdersCount,
        },
      ],
    },
    {
      title: "Katalog & Inventori",
      items: [
        {
          href: "/dashboard/produk",
          label: "Produk, Paket & Stok",
          icon: Package,
        },
        {
          href: "/dashboard/kategori",
          label: "Kategori",
          icon: FolderKanban,
        },
      ],
    },
    {
      title: "Pelanggan & Promo",
      items: [
        {
          href: "/dashboard/pelanggan",
          label: "Pelanggan & Loyalti",
          icon: Users,
        },
        {
          href: "/dashboard/voucher",
          label: "Voucher Promo",
          icon: TicketPercent,
        },
      ],
    },
    {
      title: "Toko & Tampilan",
      items: [
        {
          href: "/dashboard/konten",
          label: "Banner & Ulasan",
          icon: ImageIcon,
        },
        {
          href: "/dashboard/pengaturan",
          label: "Pengaturan & QRIS",
          icon: Settings,
        },
      ],
    },
  ];

  const isActive = (item: SidebarNavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-4 overflow-y-auto px-3 py-4">
        {sections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </p>
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/12 text-primary"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeCount !== undefined && item.badgeCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                      {item.badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Profile & Logout */}
      <div className="space-y-2.5 border-t border-border/60 bg-muted/20 p-3.5">
        <div className="rounded-xl border border-border/60 bg-background/70 px-3 py-2">
          <p className="truncate text-xs font-semibold text-foreground">
            {sessionName}
          </p>
          <p className="truncate font-mono text-[11px] text-muted-foreground">
            {sessionEmail}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-8 flex-1 rounded-xl text-xs"
            )}
          >
            <ExternalLink className="size-3.5" />
            <span>Lihat Toko</span>
          </Link>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isLoggingOut}
            onClick={onLogout}
            className="h-8 rounded-xl px-3 text-xs font-semibold"
          >
            {isLoggingOut ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <LogOut className="size-3.5" />
            )}
            <span>Keluar</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell({
  session,
  pendingOrdersCount,
  children,
}: {
  readonly session: AuthSession;
  readonly pendingOrdersCount: number;
  readonly children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  const pageTitle = PAGE_TITLES[pathname] ?? "Dashboard";

  return (
    <div className="relative z-10 flex min-h-screen w-full flex-1">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/60 bg-card/80 backdrop-blur-xl lg:flex">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-4">
          <BrandLogo size="sm" />
          <Badge
            variant="secondary"
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
          >
            Admin
          </Badge>
        </div>

        <SidebarContent
          pathname={pathname}
          sessionName={session.name}
          sessionEmail={session.email}
          pendingOrdersCount={pendingOrdersCount}
          isLoggingOut={isLoggingOut}
          onLogout={handleLogout}
        />
      </aside>

      {/* Right Main Column */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Buka sidebar menu"
                    className="size-9 shrink-0 rounded-xl lg:hidden"
                  />
                }
              >
                <Menu className="size-4.5" />
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col p-0">
                <SheetHeader className="border-b border-border/60 px-4 py-3.5">
                  <SheetTitle className="flex items-center justify-between text-left">
                    <BrandLogo size="sm" />
                    <Badge
                      variant="secondary"
                      className="rounded-full px-2 py-0.5 text-[10px] uppercase"
                    >
                      Admin
                    </Badge>
                  </SheetTitle>
                </SheetHeader>
                <Separator className="sr-only" />
                <div className="flex-1 overflow-hidden">
                  <SidebarContent
                    pathname={pathname}
                    sessionName={session.name}
                    sessionEmail={session.email}
                    pendingOrdersCount={pendingOrdersCount}
                    isLoggingOut={isLoggingOut}
                    onNavigate={() => setMobileOpen(false)}
                    onLogout={() => {
                      setMobileOpen(false);
                      void handleLogout();
                    }}
                  />
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                {pageTitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "hidden h-9 rounded-full px-3.5 text-xs font-medium sm:inline-flex"
              )}
            >
              <span>Lihat Toko</span>
              <ExternalLink className="size-3.5" />
            </Link>
            <ThemeToggle variant="outline" />
          </div>
        </header>

        {/* Active Dashboard Page Content */}
        <main className="w-full flex-1 px-4 py-5 sm:px-6 sm:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
