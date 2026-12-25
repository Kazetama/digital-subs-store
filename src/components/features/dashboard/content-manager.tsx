"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ImageIcon,
  Loader2,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";

import { RatingStars } from "@/components/common/rating-stars";
import { ImageField } from "@/components/features/dashboard/image-field";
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
import { cn } from "@/lib/utils";
import type { AdminBanner, AdminReview } from "@/types";

export function ContentManager({
  initialBanners,
  initialReviews,
}: {
  readonly initialBanners: readonly AdminBanner[];
  readonly initialReviews: readonly AdminReview[];
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"banners" | "reviews">("banners");
  const [banners, setBanners] =
    React.useState<readonly AdminBanner[]>(initialBanners);
  const [reviews, setReviews] =
    React.useState<readonly AdminReview[]>(initialReviews);

  // Banner modal state
  const [bannerOpen, setBannerOpen] = React.useState(false);
  const [editingBannerId, setEditingBannerId] = React.useState<string | null>(
    null
  );
  const [bannerTitle, setBannerTitle] = React.useState("");
  const [bannerSubtitle, setBannerSubtitle] = React.useState("");
  const [bannerImage, setBannerImage] = React.useState("");
  const [bannerLink, setBannerLink] = React.useState("/#katalog");
  const [bannerOrder, setBannerOrder] = React.useState(1);
  const [bannerActive, setBannerActive] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  // Review modal state
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [revProduct, setRevProduct] = React.useState("");
  const [revAuthor, setRevAuthor] = React.useState("");
  const [revRating, setRevRating] = React.useState(5);
  const [revComment, setRevComment] = React.useState("");

  const openBannerCreate = () => {
    setEditingBannerId(null);
    setBannerTitle("");
    setBannerSubtitle("");
    setBannerImage("");
    setBannerLink("/#katalog");
    setBannerOrder(banners.length + 1);
    setBannerActive(true);
    setBannerOpen(true);
  };

  const openBannerEdit = (b: AdminBanner) => {
    setEditingBannerId(b.id);
    setBannerTitle(b.title);
    setBannerSubtitle(b.subtitle);
    setBannerImage(b.imageUrl);
    setBannerLink(b.linkUrl);
    setBannerOrder(b.sortOrder);
    setBannerActive(b.isActive);
    setBannerOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bannerTitle.trim()) return;
    setSaving(true);
    try {
      const endpoint = editingBannerId
        ? `/api/admin/banners/${editingBannerId}`
        : "/api/admin/banners";
      const method = editingBannerId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bannerTitle.trim(),
          subtitle: bannerSubtitle.trim(),
          imageUrl: bannerImage.trim(),
          linkUrl: bannerLink.trim(),
          sortOrder: bannerOrder,
          isActive: bannerActive,
        }),
      });
      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly banners?: readonly AdminBanner[];
      };
      if (res.ok && data.ok && data.banners) {
        setBanners(data.banners);
        setBannerOpen(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBanner = async (id: string) => {
    const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    const data = (await res.json()) as {
      readonly ok: boolean;
      readonly banners?: readonly AdminBanner[];
    };
    if (res.ok && data.ok && data.banners) {
      setBanners(data.banners);
      router.refresh();
    }
  };

  const handleAddReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!revProduct.trim() || !revAuthor.trim() || !revComment.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productLabel: revProduct.trim(),
          authorName: revAuthor.trim(),
          rating: revRating,
          comment: revComment.trim(),
          isFeatured: true,
          isVisible: true,
        }),
      });
      const data = (await res.json()) as {
        readonly ok: boolean;
        readonly reviews?: readonly AdminReview[];
      };
      if (res.ok && data.ok && data.reviews) {
        setReviews(data.reviews);
        setRevProduct("");
        setRevAuthor("");
        setRevRating(5);
        setRevComment("");
        setReviewOpen(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleReview = async (
    id: string,
    patch: { isFeatured?: boolean; isVisible?: boolean }
  ) => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as {
      readonly ok: boolean;
      readonly reviews?: readonly AdminReview[];
    };
    if (res.ok && data.ok && data.reviews) {
      setReviews(data.reviews);
      router.refresh();
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    const data = (await res.json()) as {
      readonly ok: boolean;
      readonly reviews?: readonly AdminReview[];
    };
    if (res.ok && data.ok && data.reviews) {
      setReviews(data.reviews);
      router.refresh();
    }
  };

  return (
    <div className="space-y-5">
      {/* Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("banners")}
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors",
              tab === "banners"
                ? "border-foreground bg-foreground text-background"
                : "border-border/70 bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            <ImageIcon className="size-3.5" />
            <span>Banner Hero ({banners.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={cn(
              "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors",
              tab === "reviews"
                ? "border-foreground bg-foreground text-background"
                : "border-border/70 bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            <MessageSquareQuote className="size-3.5" />
            <span>Testimoni &amp; Ulasan ({reviews.length})</span>
          </button>
        </div>

        <Button
          type="button"
          onClick={
            tab === "banners" ? openBannerCreate : () => setReviewOpen(true)
          }
          className="h-9 rounded-xl px-4 text-xs font-semibold"
        >
          <Plus className="size-4" />
          <span>{tab === "banners" ? "Tambah Banner" : "Tambah Ulasan"}</span>
        </Button>
      </div>

      {/* Banners Panel */}
      {tab === "banners" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div
              key={b.id}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs"
            >
              <div className="relative flex h-36 items-center justify-center bg-muted/40">
                {b.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-muted-foreground/60">
                    <ImageIcon className="size-6" />
                    <span className="text-[11px]">Belum ada gambar banner</span>
                  </div>
                )}
                <Badge className="absolute top-2.5 left-2.5">
                  #{b.sortOrder}
                </Badge>
                <Badge
                  variant={b.isActive ? "secondary" : "outline"}
                  className="absolute top-2.5 right-2.5"
                >
                  {b.isActive ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <div className="flex items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {b.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {b.subtitle || "-"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => openBannerEdit(b)}
                    aria-label={`Edit ${b.title}`}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleDeleteBanner(b.id)}
                    aria-label={`Hapus ${b.title}`}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reviews Panel */}
      {tab === "reviews" && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card/90 shadow-xs">
          <div className="divide-y divide-border/50">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-start justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      {r.productLabel}
                    </Badge>
                    <span className="text-xs font-semibold text-foreground">
                      {r.authorName}
                    </span>
                    <RatingStars rating={r.rating} />
                    <span className="text-[11px] text-muted-foreground">
                      {r.createdAt}
                    </span>
                  </div>
                  <p className="text-xs text-foreground/90">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant={r.isFeatured ? "secondary" : "outline"}
                    size="xs"
                    onClick={() =>
                      handleToggleReview(r.id, { isFeatured: !r.isFeatured })
                    }
                    className="rounded-full text-[11px]"
                  >
                    <Star
                      className={cn(
                        "size-3",
                        r.isFeatured && "fill-amber-400 text-amber-400"
                      )}
                    />
                    <span>{r.isFeatured ? "Beranda" : "Non-Beranda"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      handleToggleReview(r.id, { isVisible: !r.isVisible })
                    }
                    className="rounded-full text-[11px]"
                  >
                    {r.isVisible ? "Tampil" : "Disembunyikan"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleDeleteReview(r.id)}
                    aria-label="Hapus ulasan"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banner Dialog */}
      <Dialog open={bannerOpen} onOpenChange={setBannerOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingBannerId ? "Edit Banner Hero" : "Tambah Banner Hero"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Banner aktif langsung tampil pada slider halaman beranda.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveBanner} className="space-y-4">
            <ImageField
              id="banner-img"
              label="Gambar Banner (16:6)"
              hint="Upload gambar promo atau tempel URL gambar."
              value={bannerImage}
              onChange={setBannerImage}
              aspect="banner"
            />
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Judul Banner</label>
              <Input
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Promo Streaming 4K"
                className="h-9.5 rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Subjudul</label>
              <Input
                value={bannerSubtitle}
                onChange={(e) => setBannerSubtitle(e.target.value)}
                placeholder="Diskon spesial akhir pekan..."
                className="h-9.5 rounded-lg text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Link Tujuan</label>
                <Input
                  value={bannerLink}
                  onChange={(e) => setBannerLink(e.target.value)}
                  placeholder="/#katalog"
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Urutan</label>
                <Input
                  type="number"
                  min={1}
                  value={bannerOrder}
                  onChange={(e) => setBannerOrder(Number(e.target.value) || 1)}
                  className="h-9.5 rounded-lg text-sm"
                />
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={bannerActive}
                onChange={(e) => setBannerActive(e.target.checked)}
                className="size-4 accent-primary"
              />
              <span>Banner Aktif</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setBannerOpen(false)}
                className="rounded-xl"
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving} className="rounded-xl">
                {saving && <Loader2 className="size-4 animate-spin" />}
                <span>Simpan Banner</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Ulasan Pelanggan</DialogTitle>
            <DialogDescription className="text-xs">
              Ulasan tampil di marquee beranda dan halaman produk.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddReview} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-medium">Nama Produk</label>
              <Input
                value={revProduct}
                onChange={(e) => setRevProduct(e.target.value)}
                placeholder="CHATGPT PLUS"
                className="h-9.5 rounded-lg text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">Nama Penulis</label>
                <Input
                  value={revAuthor}
                  onChange={(e) => setRevAuthor(e.target.value)}
                  placeholder="Raka ***utama"
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Rating (1 - 5)</label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={revRating}
                  onChange={(e) =>
                    setRevRating(
                      Math.min(5, Math.max(1, Number(e.target.value) || 5))
                    )
                  }
                  className="h-9.5 rounded-lg text-xs"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Komentar</label>
              <textarea
                rows={3}
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Proses cepat, akun langsung aktif!"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setReviewOpen(false)}
                className="rounded-xl"
              >
                Batal
              </Button>
              <Button type="submit" disabled={saving} className="rounded-xl">
                {saving && <Loader2 className="size-4 animate-spin" />}
                <span>Simpan Ulasan</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
