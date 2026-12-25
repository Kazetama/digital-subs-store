"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  QrCode,
  Save,
  Store,
} from "lucide-react";

import { ImageField } from "@/components/features/dashboard/image-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AdminStoreSettings, AuthSession } from "@/types";

export function SettingsManager({
  initialSettings,
  session,
}: {
  readonly initialSettings: AdminStoreSettings;
  readonly session: AuthSession;
}) {
  const router = useRouter();
  const [settings, setSettings] =
    React.useState<AdminStoreSettings>(initialSettings);
  const [savingStore, setSavingStore] = React.useState(false);
  const [storeMsg, setStoreMsg] = React.useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  // Admin account state
  const [adminName, setAdminName] = React.useState(session.name);
  const [adminEmail, setAdminEmail] = React.useState(session.email);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [savingAccount, setSavingAccount] = React.useState(false);
  const [accountMsg, setAccountMsg] = React.useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const handleSaveStore = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingStore(true);
    setStoreMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly settings?: AdminStoreSettings;
        readonly error?: string;
      };
      if (!res.ok || !data.ok || !data.settings) {
        setStoreMsg({
          ok: false,
          text: data.error ?? "Gagal menyimpan pengaturan.",
        });
        return;
      }
      setSettings(data.settings);
      setStoreMsg({
        ok: true,
        text: "Pengaturan toko & QRIS berhasil disimpan ke Turso dan langsung aktif di storefront.",
      });
      router.refresh();
    } catch {
      setStoreMsg({ ok: false, text: "Gagal terhubung ke server." });
    } finally {
      setSavingStore(false);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingAccount(true);
    setAccountMsg(null);
    try {
      const res = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: adminName,
          email: adminEmail,
          currentPassword,
          newPassword,
        }),
      });
      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly message?: string;
        readonly error?: string;
      };
      if (!res.ok || !data.ok) {
        setAccountMsg({
          ok: false,
          text: data.error ?? "Gagal memperbarui akun.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setAccountMsg({
        ok: true,
        text: data.message ?? "Akun admin diperbarui.",
      });
      router.refresh();
    } catch {
      setAccountMsg({ ok: false, text: "Gagal terhubung ke server." });
    } finally {
      setSavingAccount(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Store, QRIS & WhatsApp Settings */}
      <form onSubmit={handleSaveStore} className="space-y-5 lg:col-span-7">
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <QrCode className="size-4.5 text-primary" />
              <span>Pembayaran QRIS &amp; WhatsApp Admin</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ImageField
              id="settings-qris"
              label="Gambar QRIS Toko"
              hint="Upload gambar QRIS resmi kamu. Otomatis tampil di modal checkout pembeli."
              value={settings.qrisImageUrl}
              onChange={(url) =>
                setSettings((p) => ({ ...p, qrisImageUrl: url }))
              }
              aspect="qris"
            />

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Nomor WA Admin (Format 62...)
                </label>
                <Input
                  value={settings.adminWhatsappNumber}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      adminWhatsappNumber: e.target.value,
                    }))
                  }
                  placeholder="62881038266245"
                  className="h-9.5 rounded-lg font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Tampilan Nomor WA
                </label>
                <Input
                  value={settings.adminWhatsappDisplay}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      adminWhatsappDisplay: e.target.value,
                    }))
                  }
                  placeholder="+62 881-0382-66245"
                  className="h-9.5 rounded-lg font-mono text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Store className="size-4.5 text-primary" />
              <span>Identitas Toko &amp; Aturan Loyalti</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Nama Toko</label>
                <Input
                  value={settings.storeName}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, storeName: e.target.value }))
                  }
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Jam Layanan CS</label>
                <Input
                  value={settings.csHours}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, csHours: e.target.value }))
                  }
                  placeholder="08:00 - 21:00 WIB"
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Tagline Toko</label>
              <Input
                value={settings.tagline}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, tagline: e.target.value }))
                }
                className="h-9.5 rounded-lg text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Min. Transaksi Pelanggan Setia
                </label>
                <Input
                  type="number"
                  min={1}
                  value={settings.loyaltyMinOrders}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      loyaltyMinOrders: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">
                  Info Diskon Loyalti (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={90}
                  value={settings.loyaltyDiscountPercent}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      loyaltyDiscountPercent: Math.max(
                        0,
                        Number(e.target.value) || 0
                      ),
                    }))
                  }
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>
            </div>

            {storeMsg && (
              <div
                className={
                  storeMsg.ok
                    ? "flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                    : "rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
                }
              >
                {storeMsg.ok && <CheckCircle2 className="size-4 shrink-0" />}
                <span>{storeMsg.text}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={savingStore}
              className="h-10 rounded-xl px-5 text-xs font-semibold sm:text-sm"
            >
              {savingStore ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              <span>Simpan Pengaturan Toko</span>
            </Button>
          </CardContent>
        </Card>
      </form>

      {/* Admin Account & Password */}
      <form onSubmit={handleSaveAccount} className="lg:col-span-5">
        <Card className="rounded-2xl border-border/70 bg-card/90">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <KeyRound className="size-4.5 text-primary" />
              <span>Akun &amp; Kata Sandi Admin</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Nama Admin</label>
              <Input
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="h-9.5 rounded-lg text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Email Login Admin</label>
              <Input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="h-9.5 rounded-lg text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">
                Kata Sandi Lama (Isi jika ingin ubah sandi)
              </label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="h-9.5 rounded-lg text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Kata Sandi Baru</label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="h-9.5 rounded-lg text-sm"
              />
            </div>

            {accountMsg && (
              <div
                className={
                  accountMsg.ok
                    ? "flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                    : "rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
                }
              >
                {accountMsg.ok && <CheckCircle2 className="size-4 shrink-0" />}
                <span>{accountMsg.text}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="outline"
              disabled={savingAccount}
              className="h-10 w-full rounded-xl text-xs font-semibold sm:text-sm"
            >
              {savingAccount && <Loader2 className="size-4 animate-spin" />}
              <span>Perbarui Akun Admin</span>
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
