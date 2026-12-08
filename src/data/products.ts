import type { CatalogCategoryId, ProductReview, StoreProduct } from "@/types";

const DEFAULT_REVIEWS: readonly ProductReview[] = [
  {
    id: "rev-1",
    author: "Titin ***rwanti",
    date: "Jul 19, 2026",
    rating: 5,
    comment: "Proses cepat banget, akun langsung aktif dan sesuai pesanan.",
  },
  {
    id: "rev-2",
    author: "Samiah ***aksita",
    date: "Jul 18, 2026",
    rating: 4,
    comment: "Harga bersahabat dan CS sangat responsif saat bantu aktivasi.",
  },
  {
    id: "rev-3",
    author: "Tiar ***tini",
    date: "Jul 15, 2026",
    rating: 5,
    comment: "Bagus, cuma nunggu sebentar tapi worth it banget buat langganan.",
  },
  {
    id: "rev-4",
    author: "Raka ***utama",
    date: "Jul 12, 2026",
    rating: 5,
    comment:
      "Sudah langganan ke-3 kalinya di subapps, selalu aman dan garansi full.",
  },
];

export const STORE_PRODUCTS: readonly StoreProduct[] = [
  {
    id: "chatgpt-plus",
    name: "ChatGPT Plus",
    categoryId: "ai",
    categoryLabel: "AI",
    shortDescription:
      "Nikmati akses akun ChatGPT Plus dengan berbagai varian pilihan. Cocok untuk coding, tugas, produktivitas, riset, hingga pembuatan konten.",
    fullDescription:
      "Dapatkan akses penuh ChatGPT Plus (GPT-4o, o3, analisis file, pembuatan gambar, dan mode suara) dengan garansi penuh selama masa langganan. Akun dikirim otomatis setelah pembayaran terkonfirmasi dan siap langsung digunakan.",
    rating: "4.9",
    satisfaction: 96,
    sold: 84,
    popularRank: 3,
    isPopular: true,
    packages: [
      {
        id: "chatgpt-private-1m",
        group: "Private",
        name: "ChatGPT Plus - 1 Bulan",
        price: 45000,
        normalPrice: 65000,
        stock: 4,
      },
      {
        id: "chatgpt-private-3m",
        group: "Private",
        name: "ChatGPT Plus - 3 Bulan",
        price: 125000,
        normalPrice: 185000,
        stock: 0,
      },
      {
        id: "chatgpt-sharing-1m",
        group: "Sharing",
        name: "ChatGPT Sharing - 1 Bulan",
        price: 25000,
        normalPrice: 39000,
        stock: 9,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "netflix-4k",
    name: "Netflix Premium 4K",
    categoryId: "streaming",
    categoryLabel: "Streaming & Ent...",
    shortDescription:
      "Nonton film dan serial favorit kualitas Ultra HD 4K tanpa iklan. Support TV, Laptop, Tablet, dan HP dengan garansi penuh.",
    fullDescription:
      "Nikmati streaming Netflix Ultra HD 4K dengan audio spasial dan fitur download offline. Tersedia pilihan profil Private anti-screen limit maupun Sharing hemat.",
    rating: "4.9",
    satisfaction: 98,
    sold: 112,
    popularRank: 1,
    isPopular: true,
    packages: [
      {
        id: "netflix-private-1m",
        group: "Private",
        name: "Netflix 1P1U Private - 1 Bulan",
        price: 35000,
        normalPrice: 54000,
        stock: 6,
      },
      {
        id: "netflix-private-3m",
        group: "Private",
        name: "Netflix 1P1U Private - 3 Bulan",
        price: 95000,
        normalPrice: 150000,
        stock: 3,
      },
      {
        id: "netflix-sharing-1m",
        group: "Sharing",
        name: "Netflix Sharing - 1 Bulan",
        price: 20000,
        normalPrice: 32000,
        stock: 0,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "capcut-pro",
    name: "CapCut Pro",
    categoryId: "desain",
    categoryLabel: "Desain & Editing",
    shortDescription:
      "Buka semua efek Pro, AI captions, template eksklusif, dan ekspor 4K tanpa watermark untuk konten TikTok & Reels.",
    fullDescription:
      "Akses penuh fitur CapCut Pro di Mobile maupun Desktop (PC/Mac). Bebas watermark, ribuan font & efek premium, serta auto-caption cepat.",
    rating: "4.8",
    satisfaction: 95,
    sold: 65,
    popularRank: 2,
    isPopular: true,
    packages: [
      {
        id: "capcut-private-1m",
        group: "Private",
        name: "CapCut Pro Private - 1 Bulan",
        price: 22000,
        normalPrice: 39000,
        stock: 11,
      },
      {
        id: "capcut-private-1y",
        group: "Private",
        name: "CapCut Pro Private - 1 Tahun",
        price: 195000,
        normalPrice: 320000,
        stock: 2,
      },
      {
        id: "capcut-sharing-1m",
        group: "Sharing",
        name: "CapCut Pro Sharing - 1 Bulan",
        price: 12000,
        normalPrice: 20000,
        stock: 8,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "canva-pro",
    name: "Canva Pro",
    categoryId: "desain",
    categoryLabel: "Desain & Editing",
    shortDescription:
      "Desain tanpa batas dengan jutaan elemen Pro, hapus background 1 klik, Magic Studio AI, dan resize instan.",
    fullDescription:
      "Aktivasi langsung ke akun Canva milik Anda sendiri via invite resmi tim. Aman untuk semua proyek desain pribadi maupun bisnis.",
    rating: "5",
    satisfaction: 99,
    sold: 139,
    isPopular: true,
    packages: [
      {
        id: "canva-private-1m",
        group: "Private",
        name: "Canva Pro Invite - 1 Bulan",
        price: 12000,
        normalPrice: 25000,
        stock: 15,
      },
      {
        id: "canva-private-6m",
        group: "Private",
        name: "Canva Pro Invite - 6 Bulan",
        price: 45000,
        normalPrice: 90000,
        stock: 7,
      },
      {
        id: "canva-private-1y",
        group: "Private",
        name: "Canva Pro Invite - 1 Tahun",
        price: 75000,
        normalPrice: 150000,
        stock: 5,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "claude-pro",
    name: "Claude Pro",
    categoryId: "ai",
    categoryLabel: "AI",
    shortDescription:
      "Akses model Claude Opus & Sonnet untuk coding kompleks, penulisan dokumen panjang, dan Artifacts interaktif.",
    fullDescription:
      "Solusi AI terbaik untuk developer dan penulis profesional dengan batas penggunaan 5x lebih besar dibanding versi gratis.",
    rating: "4.8",
    satisfaction: 94,
    sold: 36,
    packages: [
      {
        id: "claude-private-1m",
        group: "Private",
        name: "Claude Pro Private - 1 Bulan",
        price: 55000,
        normalPrice: 85000,
        stock: 4,
      },
      {
        id: "claude-sharing-1m",
        group: "Sharing",
        name: "Claude Pro Sharing - 1 Bulan",
        price: 30000,
        normalPrice: 45000,
        stock: 6,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "duolingo-super",
    name: "Duolingo Super",
    categoryId: "edukasi",
    categoryLabel: "Edukasi",
    shortDescription:
      "Belajar bahasa asing tanpa iklan, nyawa tak terbatas, dan latihan personal berbasis AI setiap hari.",
    fullDescription:
      "Tingkatkan kemampuan bahasa Inggris, Jepang, Korea, hingga Spanyol tanpa gangguan iklan dan tanpa batas hati.",
    rating: "4.9",
    satisfaction: 97,
    sold: 42,
    isPopular: true,
    packages: [
      {
        id: "duolingo-family-1m",
        group: "Family",
        name: "Duolingo Super Family - 1 Bulan",
        price: 18000,
        normalPrice: 35000,
        stock: 10,
      },
      {
        id: "duolingo-family-1y",
        group: "Family",
        name: "Duolingo Super Family - 1 Tahun",
        price: 165000,
        normalPrice: 290000,
        stock: 4,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "spotify-premium",
    name: "Spotify Premium",
    categoryId: "musik",
    categoryLabel: "Musik & Audio",
    shortDescription:
      "Dengarkan jutaan lagu dan podcast bebas iklan, kualitas audio tinggi, dan unduh lagu untuk mode offline.",
    fullDescription:
      "Upgrade akun Spotify pribadi Anda atau dapatkan akun siap pakai dengan garansi aktif penuh selama masa berlangganan.",
    rating: "4.9",
    satisfaction: 97,
    sold: 93,
    isPopular: true,
    packages: [
      {
        id: "spotify-family-1m",
        group: "Family",
        name: "Spotify Family Plan - 1 Bulan",
        price: 19000,
        normalPrice: 35000,
        stock: 12,
      },
      {
        id: "spotify-private-3m",
        group: "Private",
        name: "Spotify Individual - 3 Bulan",
        price: 52000,
        normalPrice: 99000,
        stock: 5,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "youtube-premium",
    name: "YouTube Premium",
    categoryId: "streaming",
    categoryLabel: "Streaming & Ent...",
    shortDescription:
      "Nonton YouTube bebas iklan, putar di latar belakang, plus akses penuh YouTube Music Premium.",
    fullDescription:
      "Langsung aktif ke email Google pribadi Anda melalui undangan Family resmi. Bebas iklan di Smart TV, HP, dan Browser.",
    rating: "4.8",
    satisfaction: 96,
    sold: 77,
    isPopular: true,
    packages: [
      {
        id: "yt-family-1m",
        group: "Family",
        name: "YouTube Family Invite - 1 Bulan",
        price: 15000,
        normalPrice: 30000,
        stock: 14,
      },
      {
        id: "yt-private-3m",
        group: "Private",
        name: "YouTube Individual - 3 Bulan",
        price: 40000,
        normalPrice: 75000,
        stock: 6,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "notion-plus",
    name: "Notion Plus AI",
    categoryId: "office",
    categoryLabel: "Productivity & ...",
    shortDescription:
      "Kelola catatan, database tim, dan proyek dengan blok tak terbatas serta bantuan Notion AI bawaan.",
    fullDescription:
      "Cocok untuk mahasiswa, freelancer, dan tim startup. Termasuk riwayat versi 30 hari dan upload file tanpa batas.",
    rating: "4.9",
    satisfaction: 95,
    sold: 31,
    isPopular: true,
    packages: [
      {
        id: "notion-private-1m",
        group: "Private",
        name: "Notion Plus - 1 Bulan",
        price: 29000,
        normalPrice: 49000,
        stock: 5,
      },
      {
        id: "notion-private-1y",
        group: "Private",
        name: "Notion Plus - 1 Tahun",
        price: 290000,
        normalPrice: 450000,
        stock: 2,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "adobe-cc",
    name: "Adobe Creative Cloud",
    categoryId: "office",
    categoryLabel: "Productivity & ...",
    shortDescription:
      "Akses 20+ aplikasi Adobe (Photoshop, Illustrator, Premiere Pro, After Effects) + cloud storage 100GB.",
    fullDescription:
      "Lisensi resmi Adobe Creative Cloud All Apps aktif di akun email Anda. Mendukung fitur Generative Fill & Firefly AI.",
    rating: "4.7",
    satisfaction: 93,
    sold: 28,
    packages: [
      {
        id: "adobe-private-1m",
        group: "Private",
        name: "Adobe All Apps - 1 Bulan",
        price: 75000,
        normalPrice: 120000,
        stock: 3,
      },
      {
        id: "adobe-private-3m",
        group: "Private",
        name: "Adobe All Apps - 3 Bulan",
        price: 210000,
        normalPrice: 340000,
        stock: 2,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "hbo-max",
    name: "Max (HBO)",
    categoryId: "streaming",
    categoryLabel: "Streaming & Ent...",
    shortDescription:
      "Tonton serial original HBO, film Warner Bros, dan dokumenter eksklusif dalam resolusi 4K HDR.",
    fullDescription:
      "Akses legal dan bergaransi untuk seluruh katalog HBO, DC Universe, dan Max Originals dengan subtitle Indonesia.",
    rating: "4.6",
    satisfaction: 92,
    sold: 19,
    packages: [
      {
        id: "max-private-1m",
        group: "Private",
        name: "Max Ultimate 4K - 1 Bulan",
        price: 29000,
        normalPrice: 49000,
        stock: 5,
      },
      {
        id: "max-sharing-1m",
        group: "Sharing",
        name: "Max Sharing - 1 Bulan",
        price: 16000,
        normalPrice: 28000,
        stock: 7,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "disney-hotstar",
    name: "Disney+ Hotstar",
    categoryId: "streaming",
    categoryLabel: "Streaming & Ent...",
    shortDescription:
      "Streaming film Marvel, Pixar, Star Wars, dan drama Asia favorit hingga 4K UHD.",
    fullDescription:
      "Akun siap pakai dengan dukungan multi-perangkat dan subtitle bahasa Indonesia lengkap.",
    rating: "4.7",
    satisfaction: 94,
    sold: 54,
    packages: [
      {
        id: "disney-private-1m",
        group: "Private",
        name: "Disney+ Premium - 1 Bulan",
        price: 24000,
        normalPrice: 45000,
        stock: 8,
      },
      {
        id: "disney-sharing-1m",
        group: "Sharing",
        name: "Disney+ Sharing - 1 Bulan",
        price: 14000,
        normalPrice: 25000,
        stock: 10,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "perplexity-pro",
    name: "Perplexity Pro",
    categoryId: "ai",
    categoryLabel: "AI",
    shortDescription:
      "Mesin pencari AI dengan sitasi real-time, akses GPT-4o, Claude Sonnet, dan riset mendalam tanpa batas.",
    fullDescription:
      "Cocok untuk mahasiswa, peneliti, dan profesional yang membutuhkan jawaban cepat berbasis sumber valid.",
    rating: "4.8",
    satisfaction: 95,
    sold: 27,
    packages: [
      {
        id: "perplexity-private-1m",
        group: "Private",
        name: "Perplexity Pro - 1 Bulan",
        price: 42000,
        normalPrice: 70000,
        stock: 5,
      },
      {
        id: "perplexity-private-1y",
        group: "Private",
        name: "Perplexity Pro - 1 Tahun",
        price: 390000,
        normalPrice: 650000,
        stock: 2,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "microsoft-365",
    name: "Microsoft 365",
    categoryId: "office",
    categoryLabel: "Productivity & ...",
    shortDescription:
      "Word, Excel, PowerPoint, Outlook resmi plus OneDrive 1TB aktif di akun Microsoft pribadi Anda.",
    fullDescription:
      "Instal di hingga 5 perangkat (Windows, macOS, iOS, Android) dengan update keamanan resmi Microsoft.",
    rating: "4.9",
    satisfaction: 98,
    sold: 48,
    packages: [
      {
        id: "ms365-family-1m",
        group: "Family",
        name: "Microsoft 365 Family - 1 Bulan",
        price: 20000,
        normalPrice: 35000,
        stock: 9,
      },
      {
        id: "ms365-family-1y",
        group: "Family",
        name: "Microsoft 365 Family - 1 Tahun",
        price: 160000,
        normalPrice: 299000,
        stock: 4,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "apple-music",
    name: "Apple Music",
    categoryId: "musik",
    categoryLabel: "Musik & Audio",
    shortDescription:
      "Audio Lossless & Spatial Audio Dolby Atmos dengan lirik real-time di iPhone, Mac, dan Android.",
    fullDescription:
      "Nikmati kualitas suara studio dan lebih dari 100 juta lagu bebas iklan.",
    rating: "4.8",
    satisfaction: 95,
    sold: 22,
    packages: [
      {
        id: "apple-music-1m",
        group: "Family",
        name: "Apple Music Family - 1 Bulan",
        price: 21000,
        normalPrice: 35000,
        stock: 6,
      },
      {
        id: "apple-music-3m",
        group: "Private",
        name: "Apple Music Individual - 3 Bulan",
        price: 58000,
        normalPrice: 95000,
        stock: 3,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "nord-vpn",
    name: "NordVPN Premium",
    categoryId: "vpn",
    categoryLabel: "VPN & Keamanan",
    shortDescription:
      "Browsing aman, enkripsi berkecepatan tinggi, dan akses server 110+ negara tanpa batas bandwidth.",
    fullDescription:
      "Lindungi privasi online Anda di Wi-Fi publik dan nikmati koneksi stabil untuk streaming maupun kerja remote.",
    rating: "4.7",
    satisfaction: 94,
    sold: 33,
    packages: [
      {
        id: "nordvpn-private-1m",
        group: "Private",
        name: "NordVPN - 1 Bulan",
        price: 25000,
        normalPrice: 45000,
        stock: 7,
      },
      {
        id: "nordvpn-private-1y",
        group: "Private",
        name: "NordVPN - 1 Tahun",
        price: 190000,
        normalPrice: 320000,
        stock: 4,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "grammarly-premium",
    name: "Grammarly Premium",
    categoryId: "edukasi",
    categoryLabel: "Edukasi",
    shortDescription:
      "Koreksi grammar bahasa Inggris otomatis, cek plagiarisme, dan saran penulisan profesional berbasis AI.",
    fullDescription:
      "Terintegrasi dengan Chrome, Microsoft Word, dan Google Docs untuk membantu penulisan esai, jurnal, dan email kerja.",
    rating: "4.9",
    satisfaction: 97,
    sold: 41,
    packages: [
      {
        id: "grammarly-sharing-1m",
        group: "Sharing",
        name: "Grammarly Edu Sharing - 1 Bulan",
        price: 15000,
        normalPrice: 29000,
        stock: 8,
      },
      {
        id: "grammarly-private-1y",
        group: "Private",
        name: "Grammarly Private - 1 Tahun",
        price: 220000,
        normalPrice: 390000,
        stock: 3,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: "figma-pro",
    name: "Figma Professional",
    categoryId: "desain",
    categoryLabel: "Desain & Editing",
    shortDescription:
      "Desain UI/UX kolaboratif tanpa batas file, komponen library tim, dan Dev Mode lengkap.",
    fullDescription:
      "Upgrade workspace Figma Anda menjadi Professional untuk proyek desain produk, prototype interaktif, dan kolaborasi tim.",
    rating: "5",
    satisfaction: 98,
    sold: 29,
    packages: [
      {
        id: "figma-private-1m",
        group: "Private",
        name: "Figma Pro - 1 Bulan",
        price: 35000,
        normalPrice: 59000,
        stock: 5,
      },
      {
        id: "figma-private-1y",
        group: "Private",
        name: "Figma Pro - 1 Tahun",
        price: 340000,
        normalPrice: 550000,
        stock: 2,
      },
    ],
    reviews: DEFAULT_REVIEWS,
  },
];

export function getProductById(id: string): StoreProduct | undefined {
  return STORE_PRODUCTS.find((product) => product.id === id);
}

export function getPopularProducts(): readonly StoreProduct[] {
  return STORE_PRODUCTS.filter((p) => p.isPopular).sort(
    (a, b) => (a.popularRank ?? 99) - (b.popularRank ?? 99)
  );
}

export function filterCatalogProducts(
  products: readonly StoreProduct[],
  category: CatalogCategoryId,
  searchQuery: string
): readonly StoreProduct[] {
  const normalizedSearch = searchQuery.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory =
      category === "semua" || product.categoryId === category;
    const matchesSearch =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.categoryLabel.toLowerCase().includes(normalizedSearch);
    return matchesCategory && matchesSearch;
  });
}
