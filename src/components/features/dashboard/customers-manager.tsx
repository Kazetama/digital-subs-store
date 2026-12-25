"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  ExternalLink,
  Loader2,
  MessageCircle,
  Pencil,
  Search,
  Users,
} from "lucide-react";

import { TablePagination } from "@/components/common/table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { sanitizePhoneInput } from "@/lib/validators";
import type { AdminCustomer } from "@/types";

export function CustomersManager({
  initialCustomers,
  loyaltyMinOrders,
}: {
  readonly initialCustomers: readonly AdminCustomer[];
  readonly loyaltyMinOrders: number;
}) {
  const router = useRouter();
  const [customers, setCustomers] =
    React.useState<readonly AdminCustomer[]>(initialCustomers);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [onlyLoyal, setOnlyLoyal] = React.useState(false);
  const [pageSize, setPageSize] = React.useState(10);
  const [currentPage, setCurrentPage] = React.useState(1);

  const [editing, setEditing] = React.useState<AdminCustomer | null>(null);
  const [nameInput, setNameInput] = React.useState("");
  const [waInput, setWaInput] = React.useState("");
  const [notesInput, setNotesInput] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const loyalCount = customers.filter((c) => c.isLoyal).length;
  const withWaCount = customers.filter((c) => Boolean(c.whatsapp)).length;

  const filtered = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (onlyLoyal && !c.isLoyal) return false;
      if (!q) return true;
      return (
        c.email.toLowerCase().includes(q) ||
        (c.whatsapp?.toLowerCase().includes(q) ?? false) ||
        (c.name?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [customers, searchQuery, onlyLoyal]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = React.useMemo(
    () => filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filtered, safePage, pageSize]
  );

  const openEdit = (cust: AdminCustomer) => {
    setEditing(cust);
    setNameInput(cust.name ?? "");
    setWaInput(cust.whatsapp ?? "");
    setNotesInput(cust.notes);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/customers/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.trim(),
          whatsapp: waInput.trim(),
          notes: notesInput.trim(),
        }),
      });
      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly customers?: readonly AdminCustomer[];
      };
      if (res.ok && data.ok && data.customers) {
        setCustomers(data.customers);
        setEditing(null);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const buildWaPromoUrl = (phone: string) => {
    const digits = sanitizePhoneInput(phone);
    const target = digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits.startsWith("62")
        ? digits
        : `62${digits}`;
    const msg =
      "Halo kak! Terima kasih sudah menjadi pelanggan setia subapps. Ada promo & kode voucher spesial buat order berikutnya nih!";
    return `https://wa.me/${target}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Pelanggan</p>
              <p className="mt-1 text-2xl font-bold">{customers.length}</p>
            </div>
            <Users className="size-5 text-primary" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">
                Pelanggan Setia (&ge;{loyaltyMinOrders}x Order)
              </p>
              <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
                {loyalCount}
              </p>
            </div>
            <Award className="size-5 text-amber-500" />
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">
                Mengisi Nomor WhatsApp
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {withWaCount}
              </p>
            </div>
            <MessageCircle className="size-5 text-emerald-500" />
          </CardContent>
        </Card>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/15 px-5 py-3.5">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari email, WA, atau nama..."
              className="h-9 rounded-xl bg-background pl-9 text-xs sm:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setOnlyLoyal((v) => !v);
              setCurrentPage(1);
            }}
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors",
              onlyLoyal
                ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-border/70 bg-background text-muted-foreground hover:text-foreground"
            )}
          >
            <Award className="size-3.5" />
            <span>Hanya Pelanggan Setia</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Pelanggan (Email)</th>
                <th className="px-4 py-3">WhatsApp (Opsional)</th>
                <th className="px-4 py-3 text-center">Order Sukses</th>
                <th className="px-4 py-3 text-right">Total Belanja</th>
                <th className="px-4 py-3">Status Loyalti</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    Belum ada data pelanggan untuk filter ini.
                  </td>
                </tr>
              ) : (
                paginated.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/35">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-foreground">{c.email}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {c.name || "Tanpa nama"}
                        {c.notes ? ` • ${c.notes}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">
                      {c.whatsapp ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-foreground">
                      {c.successfulOrdersCount}x
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-foreground">
                      {formatRupiah(c.totalSpent)}
                    </td>
                    <td className="px-4 py-3">
                      {c.isLoyal ? (
                        <Badge className="gap-1 bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300">
                          <Award className="size-3" />
                          <span>Pelanggan Setia</span>
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground">
                          Reguler
                        </Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {c.whatsapp && !c.whatsapp.includes("*") && (
                          <a
                            href={buildWaPromoUrl(c.whatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "xs" }),
                              "h-7 rounded-lg px-2 text-emerald-600 hover:text-emerald-700"
                            )}
                          >
                            <MessageCircle className="size-3.5" />
                            <span>Promo</span>
                            <ExternalLink className="size-2.5" />
                          </a>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(c)}
                          aria-label={`Edit ${c.email}`}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageSizeChange={(n) => {
            setPageSize(n);
            setCurrentPage(1);
          }}
          itemLabel="pelanggan"
          onPageChange={setCurrentPage}
        />
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Catatan Pelanggan</DialogTitle>
            <DialogDescription className="font-mono text-xs">
              {editing?.email}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="cust-name"
                className="block text-xs font-medium text-foreground"
              >
                Nama (Opsional)
              </label>
              <Input
                id="cust-name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nama panggilan pelanggan"
                className="h-9.5 rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="cust-wa"
                className="block text-xs font-medium text-foreground"
              >
                WhatsApp (Opsional)
              </label>
              <Input
                id="cust-wa"
                value={waInput}
                onChange={(e) => setWaInput(e.target.value)}
                placeholder="+62812..."
                className="h-9.5 rounded-lg font-mono text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="cust-notes"
                className="block text-xs font-medium text-foreground"
              >
                Catatan Admin
              </label>
              <Input
                id="cust-notes"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Misal: Reseller, langganan Netflix tiap bulan..."
                className="h-9.5 rounded-lg text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setEditing(null)}
                className="rounded-xl"
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving} className="rounded-xl">
                {saving && <Loader2 className="size-4 animate-spin" />}
                <span>Simpan</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
