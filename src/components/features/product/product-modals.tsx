import { CheckCircle2 } from "lucide-react";

import { RatingStars } from "@/components/common/rating-stars";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { PROMO_VOUCHERS } from "@/data/payment";
import { formatRupiah } from "@/lib/format";
import type { PaymentMethod, ProductPackage, StoreProduct } from "@/types";

interface ProductModalsProps {
  readonly product: StoreProduct;
  readonly showDescriptionModal: boolean;
  readonly onOpenDescriptionChange: (open: boolean) => void;
  readonly showReviewsModal: boolean;
  readonly onOpenReviewsChange: (open: boolean) => void;
  readonly showVoucherModal: boolean;
  readonly onOpenVoucherChange: (open: boolean) => void;
  readonly onApplyVoucher: (code: string) => void;
  readonly invoiceCode: string | null;
  readonly onCloseInvoice: () => void;
  readonly selectedPackage: ProductPackage | null;
  readonly quantity: number;
  readonly email: string;
  readonly whatsapp: string;
  readonly selectedPayment: PaymentMethod | null;
  readonly totalAmount: number;
}

export function ProductModals({
  product,
  showDescriptionModal,
  onOpenDescriptionChange,
  showReviewsModal,
  onOpenReviewsChange,
  showVoucherModal,
  onOpenVoucherChange,
  onApplyVoucher,
  invoiceCode,
  onCloseInvoice,
  selectedPackage,
  quantity,
  email,
  whatsapp,
  selectedPayment,
  totalAmount,
}: ProductModalsProps) {
  return (
    <>
      {/* Modal: Full Description */}
      <Dialog
        open={showDescriptionModal}
        onOpenChange={onOpenDescriptionChange}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{product.name}</DialogTitle>
            <DialogDescription>{product.categoryLabel}</DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {product.fullDescription}
          </p>
        </DialogContent>
      </Dialog>

      {/* Modal: All Reviews */}
      <Dialog open={showReviewsModal} onOpenChange={onOpenReviewsChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Semua Ulasan ({product.reviews.length})</DialogTitle>
            <DialogDescription>
              Rating rata-rata {product.rating} / 5.0 untuk {product.name}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {product.reviews.map((review) => (
              <div
                key={review.id}
                className="space-y-1 rounded-xl border border-border/60 p-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    {review.author}
                  </span>
                  <span className="text-muted-foreground">{review.date}</span>
                </div>
                <RatingStars rating={review.rating} />
                <p className="text-xs text-muted-foreground">
                  {review.comment}
                </p>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Promo Vouchers */}
      <Dialog open={showVoucherModal} onOpenChange={onOpenVoucherChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Voucher Promo Tersedia</DialogTitle>
            <DialogDescription>
              Pilih salah satu voucher di bawah untuk langsung diterapkan.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2.5">
            {PROMO_VOUCHERS.map((voucher) => (
              <div
                key={voucher.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {voucher.code} &bull;{" "}
                    <span className="text-primary">{voucher.label}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {voucher.description}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    onApplyVoucher(voucher.code);
                    onOpenVoucherChange(false);
                  }}
                  className="shrink-0 rounded-full"
                >
                  Pakai
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Order Confirmation */}
      <Dialog
        open={invoiceCode !== null}
        onOpenChange={(open) => {
          if (!open) onCloseInvoice();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-5" />
              <DialogTitle>Pesanan Berhasil Dibuat</DialogTitle>
            </div>
            <DialogDescription>
              Kode Transaksi: <strong>{invoiceCode}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 rounded-xl border border-border/60 bg-muted/35 p-3.5 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Produk</span>
              <span className="font-medium text-foreground">
                {selectedPackage?.name} ({quantity}x)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium text-foreground">{email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">WhatsApp</span>
              <span className="font-medium text-foreground">
                +62{whatsapp}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pembayaran</span>
              <span className="font-medium text-foreground">
                {selectedPayment?.name}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between text-sm font-bold text-foreground">
              <span>Total</span>
              <span>{formatRupiah(totalAmount)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={onCloseInvoice}
              className="w-full rounded-full"
            >
              Selesai
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
