"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  Info,
  Layers3,
  Plus,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  AdminProductPackage,
  AdminProductStock,
  DigitalStockStatus,
} from "@/types";

interface ProductStocksTabProps {
  readonly packages: readonly AdminProductPackage[];
  readonly stocks: readonly AdminProductStock[];
  readonly defaultPackageId: string;
  readonly onChangeStocks: (next: readonly AdminProductStock[]) => void;
  readonly onSwitchToPackagesTab: () => void;
}

export function ProductStocksTab({
  packages,
  stocks,
  defaultPackageId,
  onChangeStocks,
  onSwitchToPackagesTab,
}: ProductStocksTabProps) {
  const [selectedPkgId, setSelectedPkgId] = React.useState(defaultPackageId);
  const [credentialsInput, setCredentialsInput] = React.useState("");
  const [notesInput, setNotesInput] = React.useState("");
  const [statusInput, setStatusInput] =
    React.useState<DigitalStockStatus>("available");
  const [filterPackageId, setFilterPackageId] = React.useState<string>("all");
  const [filterStatus, setFilterStatus] = React.useState<string>("all");
  const [revealedIds, setRevealedIds] = React.useState<Record<string, boolean>>(
    {}
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [error, setError] = React.useState("");

  const resolvedPkgId = packages.some((p) => p.id === selectedPkgId)
    ? selectedPkgId
    : (packages[0]?.id ?? "");

  const selectedPkgObj = packages.find((p) => p.id === resolvedPkgId);

  const filteredStocks = React.useMemo(() => {
    return stocks.filter((item) => {
      const matchesPkg =
        filterPackageId === "all" || item.packageId === filterPackageId;
      const matchesStatus =
        filterStatus === "all" || item.status === filterStatus;
      return matchesPkg && matchesStatus;
    });
  }, [stocks, filterPackageId, filterStatus]);

  const handleAddStocks = () => {
    if (!resolvedPkgId) {
      setError("Buat atau pilih paket layanan terlebih dahulu.");
      return;
    }

    const lines = credentialsInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setError("Masukkan minimal 1 baris kredensial akun / link invite.");
      return;
    }

    const nowLabel = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());

    const baseTime = Date.now();
    const newItems: AdminProductStock[] = lines.map((line, index) => ({
      id: `stk-${baseTime}-${index}`,
      packageId: resolvedPkgId,
      orderId: null,
      credential: line,
      notes: notesInput.trim(),
      status: statusInput,
      createdAt: nowLabel,
    }));

    onChangeStocks([...newItems, ...stocks]);
    setCredentialsInput("");
    setNotesInput("");
    setError("");
  };

  const handleUpdateStatus = (stockId: string, status: DigitalStockStatus) => {
    onChangeStocks(
      stocks.map((item) => (item.id === stockId ? { ...item, status } : item))
    );
  };

  const handleDelete = (stockId: string) => {
    onChangeStocks(stocks.filter((item) => item.id !== stockId));
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  if (packages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-10 text-center">
        <Layers3 className="size-8 text-muted-foreground/50" />
        <p className="mt-3 text-sm font-semibold text-foreground">
          Belum Ada Paket Layanan
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Tambahkan minimal 1 paket layanan terlebih dahulu agar stok akun
          digital dapat dikaitkan ke paketnya.
        </p>
        <Button
          type="button"
          size="sm"
          onClick={onSwitchToPackagesTab}
          className="mt-4 rounded-full"
        >
          Buat Paket Layanan Dulu
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Add Stock Panel */}
      <div className="space-y-3.5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
        <p className="text-xs font-semibold text-foreground">
          Tambah Stok Akun Digital (Disimpan Terenkripsi AES-256-GCM di Turso)
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="stk-pkg"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Untuk Paket Layanan
            </label>
            <div className="relative">
              <select
                id="stk-pkg"
                value={resolvedPkgId}
                onChange={(e) => {
                  setSelectedPkgId(e.target.value);
                  setError("");
                }}
                className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} ({pkg.group})
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="stk-status"
              className="block text-[11px] font-medium text-muted-foreground"
            >
              Status Awal
            </label>
            <div className="relative">
              <select
                id="stk-status"
                value={statusInput}
                onChange={(e) =>
                  setStatusInput(e.target.value as DigitalStockStatus)
                }
                className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="available">Tersedia</option>
                <option value="reserved">Direservasi</option>
                <option value="sold">Terjual</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>

        {selectedPkgObj?.fulfillmentMode === "manual_invite" && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
            <Info className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Paket ini sedang memakai mode{" "}
              <strong>Kuota Slot / Invite Manual</strong>. Jika ingin stok
              storefront dihitung otomatis dari daftar akun di bawah, ubah mode
              paket ke <strong>Stok Akun Otomatis</strong> di Tab 2.
            </span>
          </div>
        )}

        <div className="space-y-1">
          <label
            htmlFor="stk-creds"
            className="block text-[11px] font-medium text-muted-foreground"
          >
            Kredensial Akun / Link Invite (1 baris = 1 stok akun)
          </label>
          <textarea
            id="stk-creds"
            rows={3}
            value={credentialsInput}
            onChange={(e) => {
              setCredentialsInput(e.target.value);
              setError("");
            }}
            placeholder={
              "akun1@subapps.id | Pass: Rahasia123\nakun2@subapps.id | Pass: Rahasia456"
            }
            className="w-full rounded-lg border border-input bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Input
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            placeholder="Catatan / panduan login (opsional)"
            className="h-9.5 flex-1 rounded-lg text-xs"
          />
          <Button
            type="button"
            size="sm"
            onClick={handleAddStocks}
            className="h-9.5 shrink-0 rounded-lg px-4 text-xs font-semibold"
          >
            <Plus className="size-3.5" />
            <span>Tambah ke Daftar Stok</span>
          </Button>
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>

      {/* Filter & Stock List */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-foreground">
            Daftar Stok ({filteredStocks.length})
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <select
                value={filterPackageId}
                onChange={(e) => setFilterPackageId(e.target.value)}
                aria-label="Filter paket stok"
                className="h-8 cursor-pointer appearance-none rounded-lg border border-input bg-background pr-7 pl-2.5 text-[11px] text-foreground outline-none"
              >
                <option value="all">Semua Paket</option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted-foreground" />
            </div>

            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter status stok"
                className="h-8 cursor-pointer appearance-none rounded-lg border border-input bg-background pr-7 pl-2.5 text-[11px] text-foreground outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="available">Tersedia</option>
                <option value="reserved">Direservasi</option>
                <option value="sold">Terjual</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>

        {filteredStocks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 p-6 text-center text-xs text-muted-foreground">
            Belum ada stok akun untuk filter ini.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredStocks.map((item) => {
              const pkgName =
                packages.find((p) => p.id === item.packageId)?.name ?? "Paket";
              const isRevealed = Boolean(revealedIds[item.id]);

              return (
                <div
                  key={item.id}
                  className="space-y-2 rounded-xl border border-border/70 bg-card/70 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {pkgName}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        &bull; {item.createdAt}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleUpdateStatus(
                            item.id,
                            e.target.value as DigitalStockStatus
                          )
                        }
                        aria-label="Ubah status stok"
                        className={cn(
                          "h-7 cursor-pointer rounded-full border px-2.5 text-[11px] font-semibold outline-none",
                          item.status === "available" &&
                            "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
                          item.status === "reserved" &&
                            "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
                          item.status === "sold" &&
                            "border-border bg-muted text-muted-foreground"
                        )}
                      >
                        <option value="available">Tersedia</option>
                        <option value="reserved">Direservasi</option>
                        <option value="sold">Terjual</option>
                      </select>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Hapus stok"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="min-w-0 flex-1 truncate rounded-md bg-muted/70 px-2.5 py-1 font-mono text-[11px] text-foreground">
                      {isRevealed ? item.credential : "••••••••••••••••••••••••"}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() =>
                        setRevealedIds((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      aria-label={
                        isRevealed
                          ? "Sembunyikan kredensial"
                          : "Tampilkan kredensial"
                      }
                    >
                      {isRevealed ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleCopy(item.id, item.credential)}
                      aria-label="Salin kredensial"
                    >
                      {copiedId === item.id ? (
                        <Check className="size-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </Button>
                  </div>

                  {item.notes && (
                    <p className="text-[11px] text-muted-foreground">
                      Catatan: {item.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
