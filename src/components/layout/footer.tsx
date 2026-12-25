import Link from "next/link";
import { Globe, MessageCircle } from "lucide-react";

import { BrandLogo } from "@/components/common/brand-logo";
import { buildAdminWhatsAppSupportUrl } from "@/lib/whatsapp";
import type { StoreSettingsPublic } from "@/types";

export function Footer({
  settings,
}: {
  readonly settings?: StoreSettingsPublic;
}) {
  const waUrl = buildAdminWhatsAppSupportUrl(
    undefined,
    settings?.adminWhatsappNumber
  );

  return (
    <footer className="relative z-10 border-t border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-3 lg:col-span-4">
            <BrandLogo size="sm" />
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              {settings?.tagline
                ? `${settings.tagline} — Nikmati beragam langganan mulai dari AI, Streaming, Musik, Desain, hingga Produktivitas.`
                : "Semua Kebutuhan Aplikasi Premium Anda Dalam Satu Tempat — Nikmati Beragam Langganan Mulai Dari AI, Streaming, Musik, Desain, Hingga Produktivitas."}
            </p>
          </div>

          {/* Sosial Media */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-sm font-semibold text-foreground">
              Sosial Media
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Tetap terhubung melalui saluran media sosial kami.
            </p>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link
                  href="#instagram"
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <Globe className="size-4" />
                  <span>Instagram</span>
                </Link>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <MessageCircle className="size-4" />
                  <span>WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Bantuan */}
          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-sm font-semibold text-foreground">Bantuan</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="/cek-transaksi" className="hover:text-foreground">
                  Cek Transaksi
                </Link>
              </li>
              <li>
                <Link href="/#testimoni" className="hover:text-foreground">
                  Testimoni Pelanggan
                </Link>
              </li>
              <li>
                <Link href="/#katalog" className="hover:text-foreground">
                  Katalog Aplikasi
                </Link>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground"
                >
                  Hubungi Kami
                </a>
              </li>
            </ul>
          </div>

          {/* Legalitas */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">Legalitas</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link href="#privasi" className="hover:text-foreground">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="#syarat" className="hover:text-foreground">
                  Syarat &amp; Ketentuan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border/50 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; 2026 {settings?.storeName ?? "subapps"}. All rights reserved.</p>
          <p>Aplikasi Langganan Premium Terpercaya</p>
        </div>
      </div>
    </footer>
  );
}
