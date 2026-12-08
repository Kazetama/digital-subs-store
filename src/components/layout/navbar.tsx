"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  FileText,
  Handshake,
  Home,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Trash2,
  X,
  Zap,
} from "lucide-react";

import { BrandLogo } from "@/components/common/brand-logo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { INITIAL_NOTIFICATIONS } from "@/data/navigation";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { cn } from "@/lib/utils";
import type { NavTabId, NotificationItem, NotificationType } from "@/types";

interface NavItemConfig {
  readonly id: NavTabId;
  readonly label: string;
  readonly href: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: readonly NavItemConfig[] = [
  { id: "beranda", label: "Beranda", href: "/", icon: Home },
  {
    id: "cek-transaksi",
    label: "Cek Transaksi",
    href: "/cek-transaksi",
    icon: FileText,
  },
  { id: "kemitraan", label: "Kemitraan", href: "#kemitraan", icon: Handshake },
];

function NotificationIcon({ type }: { readonly type: NotificationType }) {
  if (type === "order") {
    return (
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="size-4" />
      </div>
    );
  }
  if (type === "restock") {
    return (
      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <Zap className="size-4" />
      </div>
    );
  }
  return (
    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-400">
      <Sparkles className="size-4" />
    </div>
  );
}

interface NavbarProps {
  readonly onSearchChange?: (query: string) => void;
}

export function Navbar({ onSearchChange }: NavbarProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const mounted = useIsMounted();
  const [activeTab, setActiveTab] = React.useState<NavTabId>("beranda");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<
    readonly NotificationItem[]
  >(INITIAL_NOTIFICATIONS);
  const [notifFilter, setNotifFilter] = React.useState<"all" | "unread">("all");

  const currentTab: NavTabId | null = pathname.startsWith("/cek-transaksi")
    ? "cek-transaksi"
    : pathname.startsWith("/produk")
      ? null
      : activeTab;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const visibleNotifications =
    notifFilter === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearchChange?.(value);
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <header className="sticky top-3 z-50 mx-auto mt-3 w-full max-w-6xl px-4 sm:top-4 sm:mt-4 sm:px-6">
      <div className="flex h-15 items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/85 px-4 shadow-md shadow-black/[0.04] backdrop-blur-xl sm:px-5 dark:shadow-black/25">
        {/* Left: Brand + Desktop Navigation */}
        <div className="flex items-center gap-6">
          <BrandLogo showBadge onClick={() => setActiveTab("beranda")} />

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "h-9 rounded-full px-3.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary hover:bg-primary/15 dark:bg-primary/15"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Search + Notification Bell + Dark Mode + Mobile Menu */}
        <div className="flex items-center gap-2">
          {/* Compact Search Popover (Mobile & Tablet < lg) */}
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Cari aplikasi"
                  className="size-9 rounded-full lg:hidden"
                />
              }
            >
              <Search className="size-4.5" />
            </PopoverTrigger>
            <PopoverContent align="end" sideOffset={8} className="w-72 p-2">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Cari aplikasi..."
                  autoFocus
                  className="h-9 rounded-full pr-8 pl-9 text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearch("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </PopoverContent>
          </Popover>

          {/* Desktop Search */}
          <div className="relative hidden items-center lg:flex">
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Cari aplikasi..."
              className="h-9 w-56 rounded-full border-border/60 bg-muted/50 pr-8 pl-9 text-sm focus-visible:bg-background xl:w-64"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Notification Bell Popover */}
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Notifikasi"
                  className="relative size-9 rounded-full"
                />
              }
            >
              <Bell className="size-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-background">
                  {unreadCount}
                </span>
              )}
            </PopoverTrigger>

            <PopoverContent
              align="end"
              sideOffset={8}
              className="w-80 overflow-hidden p-0 sm:w-96"
            >
              <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">Notifikasi</span>
                  {unreadCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="h-5 px-1.5 text-[11px]"
                    >
                      {unreadCount} baru
                    </Badge>
                  )}
                </div>
                {unreadCount > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={markAllAsRead}
                    className="h-7 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <CheckCheck className="size-3.5" />
                    Tandai dibaca
                  </Button>
                )}
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 border-b border-border/40 bg-muted/30 px-3 py-2">
                <Button
                  type="button"
                  variant={notifFilter === "all" ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() => setNotifFilter("all")}
                  className="rounded-full px-2.5"
                >
                  Semua ({notifications.length})
                </Button>
                <Button
                  type="button"
                  variant={notifFilter === "unread" ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() => setNotifFilter("unread")}
                  className="rounded-full px-2.5"
                >
                  Belum dibaca ({unreadCount})
                </Button>
              </div>

              {/* Notification List */}
              <div className="max-h-80 divide-y divide-border/40 overflow-y-auto">
                {visibleNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
                    <Bell className="size-8 text-muted-foreground/40" />
                    <p className="text-sm font-medium text-muted-foreground">
                      Tidak ada notifikasi
                    </p>
                    <p className="text-xs text-muted-foreground/75">
                      Promo terbaru dan status pesanan akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  visibleNotifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => markAsRead(notif.id)}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60",
                        !notif.read && "bg-primary/[0.04]"
                      )}
                    >
                      <NotificationIcon type={notif.type} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={cn(
                              "truncate text-xs",
                              !notif.read
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground/80"
                            )}
                          >
                            {notif.title}
                          </p>
                          {!notif.read && (
                            <span className="size-2 shrink-0 rounded-full bg-violet-500" />
                          )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {notif.message}
                        </p>
                        <span className="mt-1 block text-[11px] text-muted-foreground/75">
                          {notif.time}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="flex items-center justify-between border-t border-border/60 bg-muted/20 px-3 py-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={clearAllNotifications}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    Hapus semua
                  </Button>
                  <Link
                    href="/cek-transaksi"
                    className="px-2 text-xs font-medium text-primary hover:underline"
                  >
                    Cek transaksi
                  </Link>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {/* Dark Mode Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="size-9 shrink-0 rounded-full"
          >
            {mounted ? (
              resolvedTheme === "dark" ? (
                <Sun className="size-4.5 text-amber-400 transition-transform duration-200" />
              ) : (
                <Moon className="size-4.5 text-foreground transition-transform duration-200" />
              )
            ) : (
              <Moon className="size-4.5 opacity-50" />
            )}
          </Button>

          {/* Mobile & Tablet Menu Drawer */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  className="size-9 rounded-full md:hidden"
                  aria-label="Buka menu navigasi"
                />
              }
            >
              <Menu className="size-4.5" />
            </SheetTrigger>
            <SheetContent side="right" className="flex w-80 flex-col p-0">
              <SheetHeader className="border-b border-border/60 px-5 py-4">
                <SheetTitle className="flex items-center gap-2.5 text-left">
                  <BrandLogo size="sm" />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4">
                {/* Mobile Search */}
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Cari aplikasi..."
                    className="h-9 rounded-full pr-8 pl-9 text-sm"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => handleSearch("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                {/* Main Menu Links */}
                <div className="flex flex-col gap-1">
                  <span className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Menu Utama
                  </span>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileOpen(false);
                        }}
                        className={cn(
                          buttonVariants({
                            variant: isActive ? "secondary" : "ghost",
                          }),
                          "h-10 justify-start rounded-xl px-3 text-sm font-medium"
                        )}
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Footer Theme Toggle in Mobile Sheet */}
              <div className="flex items-center justify-between border-t border-border/60 bg-muted/20 p-4">
                <span className="text-xs font-medium text-muted-foreground">
                  Mode Tampilan
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={toggleTheme}
                  className="gap-2 rounded-full"
                >
                  {mounted && resolvedTheme === "dark" ? (
                    <>
                      <Sun className="size-3.5 text-amber-400" />
                      <span>Terang</span>
                    </>
                  ) : (
                    <>
                      <Moon className="size-3.5" />
                      <span>Gelap</span>
                    </>
                  )}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
