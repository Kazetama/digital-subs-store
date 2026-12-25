"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Award, ChevronDown, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import type { AdminVoucher } from "@/types";

interface VoucherFormState {
  readonly code: string;
  readonly label: string;
  readonly description: string;
  readonly type: "percent" | "flat";
  readonly value: number;
  readonly minSubtotal: number;
  readonly minCustomerOrders: number;
  readonly maxUses: string;
  readonly expiresAt: string;
  readonly isActive: boolean;
}

const EMPTY_FORM: VoucherFormState = {
  code: "",
  label: "",
  description: "",
  type: "percent",
  value: 10,
  minSubtotal: 0,
  minCustomerOrders: 0,
  maxUses: "",
  expiresAt: "",
  isActive: true,
};

export function VouchersCrud({
  initialVouchers,
}: {
  readonly initialVouchers: readonly AdminVoucher[];
}) {
  const router = useRouter();
  const [vouchers, setVouchers] =
    React.useState<readonly AdminVoucher[]>(initialVouchers);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<VoucherFormState>(EMPTY_FORM);
  const [error, setError] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setDialogOpen(true);
  };

  const openEdit = (v: AdminVoucher) => {
    setEditingId(v.id);
    setForm({
      code: v.code,
      label: v.label,
      description: v.description,
      type: v.type,
      value: v.value,
      minSubtotal: v.minSubtotal,
      minCustomerOrders: v.minCustomerOrders,
      maxUses: v.maxUses !== null ? String(v.maxUses) : "",
      expiresAt: v.expiresAt ?? "",
      isActive: v.isActive,
    });
    setError("");
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const endpoint = editingId
        ? `/api/admin/vouchers/${editingId}`
        : "/api/admin/vouchers";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.trim().toUpperCase(),
          label: form.label.trim(),
          description: form.description.trim(),
          type: form.type,
          value: form.value,
          minSubtotal: form.minSubtotal,
          minCustomerOrders: form.minCustomerOrders,
          maxUses: form.maxUses.trim() ? Number(form.maxUses.trim()) : null,
          expiresAt: form.expiresAt.trim(),
          isActive: form.isActive,
        }),
      });

      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly vouchers?: readonly AdminVoucher[];
        readonly error?: string;
      };

      if (!res.ok || !data.ok || !data.vouchers) {
        setError(data.error ?? "Gagal menyimpan voucher.");
        return;
      }

      setVouchers(data.vouchers);
      setDialogOpen(false);
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/vouchers/${id}`, { method: "DELETE" });
    const data = (await res.json()) as {
      readonly ok: boolean;
      readonly vouchers?: readonly AdminVoucher[];
    };
    if (res.ok && data.ok && data.vouchers) {
      setVouchers(data.vouchers);
      router.refresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-muted/15 px-5 py-3.5">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Daftar Voucher Promo ({vouchers.length})
            </p>
            <p className="text-xs text-muted-foreground">
              Langsung aktif di form checkout pengguna, termasuk syarat khusus
              pelanggan setia.
            </p>
          </div>
          <Button
            type="button"
            onClick={openCreate}
            className="h-9 rounded-xl px-4 text-xs font-semibold"
          >
            <Plus className="size-4" />
            <span>Tambah Voucher</span>
          </Button>
        </div>

        <div className="divide-y divide-border/50">
          {vouchers.length === 0 ? (
            <div className="px-5 py-12 text-center text-xs text-muted-foreground">
              Belum ada voucher promo.
            </div>
          ) : (
            vouchers.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-muted/25"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
                      {v.code}
                    </span>
                    <span className="text-xs font-semibold text-foreground sm:text-sm">
                      {v.label}
                    </span>
                    <Badge
                      variant={v.isActive ? "secondary" : "outline"}
                      className={
                        v.isActive
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "text-muted-foreground"
                      }
                    >
                      {v.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                    {v.minCustomerOrders > 0 && (
                      <Badge className="gap-1 bg-amber-500/15 text-[10px] text-amber-700 dark:text-amber-300">
                        <Award className="size-3" />
                        <span>Min. {v.minCustomerOrders}x Order</span>
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {v.description || "-"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Diskon:{" "}
                    <strong className="text-foreground">
                      {v.type === "percent"
                        ? `${v.value}%`
                        : formatRupiah(v.value)}
                    </strong>{" "}
                    &bull; Min. Belanja: {formatRupiah(v.minSubtotal)} &bull;
                    Terpakai: {v.usedCount}
                    {v.maxUses !== null ? `/${v.maxUses}` : ""}
                    {v.expiresAt ? ` • Berlaku s/d ${v.expiresAt}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => openEdit(v)}
                    aria-label={`Edit ${v.code}`}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleDelete(v.id)}
                    aria-label={`Hapus ${v.code}`}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Voucher" : "Tambah Voucher Baru"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Isi syarat &ldquo;Min. Order Pelanggan&rdquo; (&gt; 0) untuk
              membuat voucher khusus pelanggan setia.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Kode Voucher</label>
                <Input
                  value={form.code}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      code: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="SETIA15"
                  className="h-9.5 rounded-lg font-mono text-xs uppercase"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Label Singkat</label>
                <Input
                  value={form.label}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, label: e.target.value }))
                  }
                  placeholder="Diskon 15%"
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium">Deskripsi</label>
              <Input
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Potongan khusus pelanggan setia..."
                className="h-9.5 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Tipe Diskon</label>
                <div className="relative">
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        type: e.target.value as "percent" | "flat",
                      }))
                    }
                    className="h-9.5 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-8 pl-3 text-xs"
                  >
                    <option value="percent">Persentase (%)</option>
                    <option value="flat">Nominal (Rp)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Nilai ({form.type === "percent" ? "%" : "Rp"})
                </label>
                <Input
                  type="number"
                  min={1}
                  value={form.value}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      value: Number(e.target.value) || 0,
                    }))
                  }
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Min. Belanja (Rp)</label>
                <Input
                  type="number"
                  min={0}
                  value={form.minSubtotal}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      minSubtotal: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Min. Order Pelanggan
                </label>
                <Input
                  type="number"
                  min={0}
                  value={form.minCustomerOrders}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      minCustomerOrders: Math.max(
                        0,
                        Number(e.target.value) || 0
                      ),
                    }))
                  }
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Batas Kuota (Opsional)
                </label>
                <Input
                  type="number"
                  min={1}
                  value={form.maxUses}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, maxUses: e.target.value }))
                  }
                  placeholder="Tanpa batas"
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Tanggal Berakhir (Opsional)
                </label>
                <Input
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, expiresAt: e.target.value }))
                  }
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isActive: e.target.checked }))
                }
                className="size-4 accent-primary"
              />
              <span>Voucher Aktif</span>
            </label>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setDialogOpen(false)}
                className="rounded-xl"
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving} className="rounded-xl">
                {saving && <Loader2 className="size-4 animate-spin" />}
                <span>Simpan Voucher</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
