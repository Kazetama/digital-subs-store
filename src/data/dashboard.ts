import { STORE_PRODUCTS } from "@/data/products";
import { slugify } from "@/lib/format";
import type {
  AdminCategory,
  AdminProduct,
  AdminProductStock,
} from "@/types";

export { slugify };

function inferDurationDays(packageName: string): number {
  const lower = packageName.toLowerCase();
  if (lower.includes("1 tahun")) return 365;
  if (lower.includes("6 bulan")) return 180;
  if (lower.includes("3 bulan")) return 90;
  return 30;
}

export const INITIAL_ADMIN_CATEGORIES: readonly AdminCategory[] = [
  {
    id: "ai",
    slug: "ai",
    name: "AI & Produktivitas",
    description: "ChatGPT Plus, Claude Pro, Perplexity Pro",
    iconKey: "sparkles",
    sortOrder: 1,
    isActive: true,
    productCount: 3,
  },
  {
    id: "streaming",
    slug: "streaming",
    name: "Streaming & Entertainment",
    description: "Netflix 4K, YouTube Premium, Max (HBO), Disney+",
    iconKey: "film",
    sortOrder: 2,
    isActive: true,
    productCount: 4,
  },
  {
    id: "desain",
    slug: "desain",
    name: "Desain & Editing",
    description: "Canva Pro, CapCut Pro, Figma Professional",
    iconKey: "palette",
    sortOrder: 3,
    isActive: true,
    productCount: 3,
  },
  {
    id: "musik",
    slug: "musik",
    name: "Musik & Audio",
    description: "Spotify Premium, Apple Music",
    iconKey: "music",
    sortOrder: 4,
    isActive: true,
    productCount: 2,
  },
  {
    id: "office",
    slug: "office",
    name: "Productivity & Office",
    description: "Notion Plus AI, Adobe Creative Cloud, Microsoft 365",
    iconKey: "briefcase",
    sortOrder: 5,
    isActive: true,
    productCount: 3,
  },
  {
    id: "edukasi",
    slug: "edukasi",
    name: "Edukasi",
    description: "Duolingo Super, Grammarly Premium",
    iconKey: "graduation-cap",
    sortOrder: 6,
    isActive: true,
    productCount: 2,
  },
  {
    id: "vpn",
    slug: "vpn",
    name: "VPN & Keamanan",
    description: "NordVPN Premium",
    iconKey: "shield-check",
    sortOrder: 7,
    isActive: true,
    productCount: 1,
  },
];

const SAMPLE_STOCKS_BY_PRODUCT: Record<string, readonly AdminProductStock[]> = {
  "chatgpt-plus": [
    {
      id: "stk-1",
      packageId: "chatgpt-private-1m",
      orderId: null,
      credential: "gpt.user01@subapps.id | Pass: Sub@2026#01",
      notes: "Akun Private, login via web chatgpt.com",
      status: "available",
      createdAt: "09 Dec 2026 08:15",
    },
    {
      id: "stk-2",
      packageId: "chatgpt-private-1m",
      orderId: null,
      credential: "gpt.user02@subapps.id | Pass: Sub@2026#02",
      notes: "Akun Private, dilarang ubah email",
      status: "available",
      createdAt: "09 Dec 2026 08:12",
    },
    {
      id: "stk-8",
      packageId: "chatgpt-sharing-1m",
      orderId: null,
      credential: "gpt.share01@subapps.id | Pass: Share!2026",
      notes: "Maksimal 1 device aktif per pembeli",
      status: "sold",
      createdAt: "08 Dec 2026 06:08",
    },
  ],
  "netflix-4k": [
    {
      id: "stk-3",
      packageId: "netflix-private-1m",
      orderId: null,
      credential: "nf.slot04@subapps.id | Pass: Nf4K!8821 | Profil 2 (PIN 1020)",
      notes: "1 Profil 1 User, support Smart TV & HP",
      status: "available",
      createdAt: "08 Dec 2026 21:40",
    },
    {
      id: "stk-4",
      packageId: "netflix-private-1m",
      orderId: null,
      credential: "nf.slot05@subapps.id | Pass: Nf4K!9932 | Profil 3 (PIN 3040)",
      notes: "Sedang menunggu konfirmasi pembayaran QRIS",
      status: "reserved",
      createdAt: "08 Dec 2026 19:20",
    },
  ],
  "canva-pro": [
    {
      id: "stk-5",
      packageId: "canva-private-1y",
      orderId: null,
      credential: "https://canva.com/brand/join?token=subapps-team-8821",
      notes: "Link invite tim resmi, langsung klik dari akun Canva pembeli",
      status: "available",
      createdAt: "08 Dec 2026 15:05",
    },
  ],
  "capcut-pro": [
    {
      id: "stk-6",
      packageId: "capcut-private-1m",
      orderId: null,
      credential: "capcut.09@subapps.id | Pass: CcPro!2026",
      notes: "Support Mobile & Desktop PC/Mac",
      status: "available",
      createdAt: "07 Dec 2026 17:45",
    },
  ],
  "spotify-premium": [
    {
      id: "stk-7",
      packageId: "spotify-family-1m",
      orderId: null,
      credential: "Invite Family: Jl. Sudirman No. 10, Jakarta | Token #SP-441",
      notes: "Terkirim otomatis ke pesanan INV20261207FD",
      status: "sold",
      createdAt: "07 Dec 2026 19:18",
    },
  ],
};

export const INITIAL_ADMIN_PRODUCTS: readonly AdminProduct[] =
  STORE_PRODUCTS.map((product) => {
    const prodStocks = SAMPLE_STOCKS_BY_PRODUCT[product.id] ?? [];
    return {
      id: product.id,
      slug: product.id,
      name: product.name,
      categoryId: product.categoryId,
      categoryName: product.categoryLabel,
      shortDescription: product.shortDescription,
      fullDescription: product.fullDescription,
      thumbnailUrl: product.thumbnailUrl ?? "",
      bannerBgUrl: product.bannerBgUrl ?? "",
      isPopular: Boolean(product.isPopular),
      popularRank: product.popularRank ?? null,
      rating: product.rating,
      satisfaction: product.satisfaction,
      sold: product.sold,
      isActive: true,
      packages: product.packages.map((pkg, idx) => {
        const availCount = prodStocks.filter(
          (s) => s.packageId === pkg.id && s.status === "available"
        ).length;
        const hasCredentialRows = prodStocks.some((s) => s.packageId === pkg.id);
        const mode = hasCredentialRows ? "credential_pool" : "manual_invite";
        return {
          id: pkg.id,
          group: pkg.group,
          name: pkg.name,
          durationDays: inferDurationDays(pkg.name),
          price: pkg.price,
          normalPrice: pkg.normalPrice,
          fulfillmentMode: mode,
          manualStock: pkg.stock,
          availableStockCount: availCount,
          effectiveStock: mode === "manual_invite" ? pkg.stock : availCount,
          sortOrder: idx + 1,
          isActive: true,
        };
      }),
      stocks: prodStocks,
    };
  });

export function getProductStockStats(product: AdminProduct): {
  readonly availableCount: number;
  readonly reservedCount: number;
  readonly soldCount: number;
  readonly lowestPrice: number | null;
} {
  let availableCount = 0;
  let reservedCount = 0;
  let soldCount = 0;

  for (const pkg of product.packages) {
    if (pkg.isActive) {
      availableCount += pkg.effectiveStock;
    }
  }

  for (const stock of product.stocks) {
    if (stock.status === "reserved") reservedCount += 1;
    else if (stock.status === "sold") soldCount += 1;
  }

  let lowestPrice: number | null = null;
  for (const pkg of product.packages) {
    if (lowestPrice === null || pkg.price < lowestPrice) {
      lowestPrice = pkg.price;
    }
  }

  return { availableCount, reservedCount, soldCount, lowestPrice };
}
