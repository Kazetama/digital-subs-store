import type { BannerSlide } from "@/types";

export const HERO_AUTOPLAY_INTERVAL_MS = 4500;

export const BANNER_SLIDES: readonly BannerSlide[] = [
  {
    id: "slide-1",
    label: "Banner 01 — Promo Utama subapps",
    subtitle: "Placeholder gambar banner utama (16:6)",
    accentClass: "from-violet-500/12 via-indigo-500/5 to-transparent",
  },
  {
    id: "slide-2",
    label: "Banner 02 — Streaming & Hiburan 4K",
    subtitle: "Placeholder gambar promo Netflix & YouTube",
    accentClass: "from-rose-500/12 via-orange-500/5 to-transparent",
  },
  {
    id: "slide-3",
    label: "Banner 03 — AI & Produktivitas Pro",
    subtitle: "Placeholder gambar promo ChatGPT & Canva",
    accentClass: "from-sky-500/12 via-cyan-500/5 to-transparent",
  },
  {
    id: "slide-4",
    label: "Banner 04 — Paket Bundle & Reseller",
    subtitle: "Placeholder gambar penawaran kemitraan",
    accentClass: "from-emerald-500/12 via-teal-500/5 to-transparent",
  },
];
