import type { Testimonial } from "@/types";

export const TESTIMONIAL_AVERAGE_RATING = "4.8";
export const TESTIMONIAL_TOTAL_COUNT = 328;

export const ROW_ONE_TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "testi-1",
    product: "NETFLIX 4K",
    rating: 4.0,
    comment: "Oke lah, pengiriman data lancar dan langsung bisa dipakai.",
    author: "Jama***idah",
    initial: "J",
    date: "18 Okt 2026, 21.47",
  },
  {
    id: "testi-2",
    product: "CLAUDE PRO",
    rating: 5.0,
    comment: "Luar biasa, gak nyangka secepat ini. Five stars!",
    author: "Tar***mah",
    initial: "T",
    date: "17 Okt 2026, 19.50",
  },
  {
    id: "testi-3",
    product: "CHATGPT PLUS",
    rating: 4.0,
    comment: "Cukup memuaskan, akan order lagi untuk bulan depan.",
    author: "Harj***yono",
    initial: "H",
    date: "16 Okt 2026, 04.24",
  },
  {
    id: "testi-4",
    product: "SPOTIFY PREMIUM",
    rating: 5.0,
    comment: "Mantap, prosesnya cepat dan aman. Recommended!",
    author: "Prabu V***ar S.",
    initial: "P",
    date: "15 Okt 2026, 07.04",
  },
  {
    id: "testi-5",
    product: "CANVA PRO",
    rating: 5.0,
    comment: "Pengerjaan cepat dan hasilnya memuaskan, invite langsung masuk.",
    author: "Makar***putra",
    initial: "M",
    date: "14 Okt 2026, 13.15",
  },
];

export const ROW_TWO_TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "testi-6",
    product: "CAPCUT PRO",
    rating: 4.0,
    comment: "Overall puas, ada sedikit kendala kecil tapi langsung teratasi.",
    author: "Bakia***yanto",
    initial: "B",
    date: "1 Nov 2026, 22.03",
  },
  {
    id: "testi-7",
    product: "YOUTUBE PREMIUM",
    rating: 4.0,
    comment: "Bagus kok, sesuai yang dijanjikan dan bebas iklan.",
    author: "Yuni *** S.Pt",
    initial: "Y",
    date: "24 Okt 2026, 18.35",
  },
  {
    id: "testi-8",
    product: "PERPLEXITY PRO",
    rating: 5.0,
    comment: "Pelayanan terbaik yang pernah saya coba. Mantap!",
    author: "Aslijan ***dra S.",
    initial: "A",
    date: "24 Okt 2026, 01.52",
  },
  {
    id: "testi-9",
    product: "NOTION PLUS",
    rating: 5.0,
    comment: "Harga bersaing, kualitas oke. Recommended seller.",
    author: "Nurul ***ustina",
    initial: "N",
    date: "20 Okt 2026, 15.15",
  },
  {
    id: "testi-10",
    product: "DUOLINGO SUPER",
    rating: 5.0,
    comment: "Langsung aktif di akun pribadi tanpa ribet, CS ramah banget.",
    author: "Raka ***utama",
    initial: "R",
    date: "19 Okt 2026, 11.40",
  },
];

export const ALL_TESTIMONIALS: readonly Testimonial[] = [
  ...ROW_ONE_TESTIMONIALS,
  ...ROW_TWO_TESTIMONIALS,
];
