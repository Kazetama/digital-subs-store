import type { TransactionRecord } from "@/types";

export const RECENT_TRANSACTIONS: readonly TransactionRecord[] = [
  {
    id: "tx-1",
    fullInvoice: "INV2026120808",
    maskedInvoice: "INV*********08",
    date: "08 Dec 2026 06:08",
    category: "AI",
    product: "ChatGPT Plus Private - 1 Bulan",
    phoneMasked: "0812****8821",
    paymentMethod: "QRIS (Instan)",
    price: 45000,
    status: "Berhasil",
  },
  {
    id: "tx-2",
    fullInvoice: "INV20261208D2",
    maskedInvoice: "INV*********D2",
    date: "08 Dec 2026 00:01",
    category: "AI",
    product: "Claude Pro Private - 1 Bulan",
    phoneMasked: "0857****1940",
    paymentMethod: "GoPay",
    price: 55000,
    status: "Berhasil",
  },
  {
    id: "tx-3",
    fullInvoice: "INV20261207A8",
    maskedInvoice: "INV*********A8",
    date: "07 Dec 2026 20:38",
    category: "Streaming & Entertainment",
    product: "Netflix 1P1U Private - 1 Bulan",
    phoneMasked: "0813****4412",
    paymentMethod: "QRIS (Instan)",
    price: 35000,
    status: "Berhasil",
  },
  {
    id: "tx-4",
    fullInvoice: "INV20261207FD",
    maskedInvoice: "INV*********FD",
    date: "07 Dec 2026 19:18",
    category: "Musik & Audio",
    product: "Spotify Family Plan - 1 Bulan",
    phoneMasked: "0821****7709",
    paymentMethod: "DANA",
    price: 19000,
    status: "Berhasil",
  },
  {
    id: "tx-5",
    fullInvoice: "INV2026120792",
    maskedInvoice: "INV*********92",
    date: "07 Dec 2026 13:11",
    category: "Desain & Editing",
    product: "Canva Pro Invite - 1 Tahun",
    phoneMasked: "0896****3155",
    paymentMethod: "QRIS (Instan)",
    price: 75000,
    status: "Berhasil",
  },
  {
    id: "tx-6",
    fullInvoice: "INV20261207FB",
    maskedInvoice: "INV*********FB",
    date: "07 Dec 2026 10:32",
    category: "Desain & Editing",
    product: "CapCut Pro Private - 1 Bulan",
    phoneMasked: "0852****6083",
    paymentMethod: "OVO",
    price: 22000,
    status: "Berhasil",
  },
  {
    id: "tx-7",
    fullInvoice: "INV20261207EF",
    maskedInvoice: "INV*********EF",
    date: "07 Dec 2026 05:19",
    category: "Streaming & Entertainment",
    product: "YouTube Family Invite - 1 Bulan",
    phoneMasked: "0878****9214",
    paymentMethod: "QRIS (Instan)",
    price: 15000,
    status: "Berhasil",
  },
  {
    id: "tx-8",
    fullInvoice: "INV2026120664",
    maskedInvoice: "INV*********64",
    date: "06 Dec 2026 14:16",
    category: "Edukasi",
    product: "Duolingo Super Family - 1 Bulan",
    phoneMasked: "0819****5520",
    paymentMethod: "BCA Virtual Account",
    price: 18000,
    status: "Berhasil",
  },
  {
    id: "tx-9",
    fullInvoice: "INV202612061C",
    maskedInvoice: "INV*********1C",
    date: "06 Dec 2026 12:55",
    category: "Productivity & Office",
    product: "Notion Plus - 1 Bulan",
    phoneMasked: "0811****0478",
    paymentMethod: "QRIS (Instan)",
    price: 29000,
    status: "Berhasil",
  },
  {
    id: "tx-10",
    fullInvoice: "INV2026120675",
    maskedInvoice: "INV*********75",
    date: "06 Dec 2026 12:28",
    category: "Productivity & Office",
    product: "Microsoft 365 Family - 1 Tahun",
    phoneMasked: "0822****6391",
    paymentMethod: "Mandiri Virtual Account",
    price: 160000,
    status: "Berhasil",
  },
];

export function findTransactionByQuery(
  query: string
): TransactionRecord | undefined {
  const normalized = query.trim().toUpperCase();
  if (!normalized) return undefined;

  return RECENT_TRANSACTIONS.find(
    (tx) =>
      tx.fullInvoice.toUpperCase() === normalized ||
      tx.maskedInvoice.toUpperCase() === normalized ||
      (normalized.length >= 2 &&
        tx.fullInvoice.toUpperCase().endsWith(normalized))
  );
}
