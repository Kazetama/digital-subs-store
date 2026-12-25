"use client";

import * as React from "react";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ImageFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly aspect: "square" | "banner" | "qris";
}

function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:image/")
  );
}

async function compressImageToDataUrl(
  file: File,
  aspect: "square" | "banner" | "qris"
): Promise<string> {
  const maxWidth = aspect === "banner" ? 1280 : aspect === "qris" ? 640 : 480;
  const maxHeight = aspect === "banner" ? 520 : aspect === "qris" ? 640 : 480;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const rawUrl = reader.result;
      if (typeof rawUrl !== "string") {
        reject(new Error("Format file tidak valid."));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxWidth / img.width,
          maxHeight / img.height
        );
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);

        // QRIS tetap crisp pakai PNG/WebP kualitas tinggi
        const mime =
          aspect === "qris" ? "image/png" : "image/webp";
        const quality = aspect === "qris" ? 0.95 : 0.85;
        const out = canvas.toDataURL(mime, quality);
        resolve(out);
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageField({
  id,
  label,
  hint,
  value,
  onChange,
  aspect,
}: ImageFieldProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [compressing, setCompressing] = React.useState(false);
  const [error, setError] = React.useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }

    setError("");
    setCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, aspect);
      onChange(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memproses file gambar."
      );
    } finally {
      setCompressing(false);
    }
  };

  const hasValidPreview = Boolean(value.trim()) && isSafeImageSrc(value);

  return (
    <div className="space-y-2">
      <div>
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-foreground"
        >
          {label}
        </label>
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      </div>

      {/* Visual Preview Container */}
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border border-dashed border-border/80 bg-muted/35",
          aspect === "square"
            ? "size-28"
            : aspect === "qris"
              ? "size-44 bg-white p-2 dark:bg-zinc-900"
              : "h-28 w-full"
        )}
      >
        {hasValidPreview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label}
              className={cn(
                "h-full w-full",
                aspect === "qris" ? "object-contain" : "object-cover"
              )}
            />
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label={`Hapus ${label}`}
              className="absolute top-1.5 right-1.5 flex size-6 cursor-pointer items-center justify-center rounded-full bg-zinc-950/75 text-white transition-colors hover:bg-zinc-950"
            >
              <X className="size-3.5" />
            </button>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-2 text-center">
            {compressing ? (
              <Loader2 className="size-5 animate-spin text-primary" />
            ) : (
              <ImageIcon className="size-5 text-muted-foreground/60" />
            )}
            <span className="text-[10px] text-muted-foreground">
              {compressing ? "Mengompresi..." : "Belum ada gambar"}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              disabled={compressing}
              onClick={() => fileInputRef.current?.click()}
              className="h-6 rounded-full px-2.5 text-[10px]"
            >
              Pilih File
            </Button>
          </div>
        )}
      </div>

      {/* URL Input + Upload Trigger */}
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="text"
          value={value.startsWith("data:image/") ? "" : value}
          onChange={(e) => {
            setError("");
            onChange(e.target.value);
          }}
          placeholder={
            value.startsWith("data:image/")
              ? "Gambar lokal tersimpan (tempel URL jika ingin ganti)"
              : "https://... atau klik Upload"
          }
          className="h-9 flex-1 rounded-lg text-xs"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={compressing}
          onClick={() => fileInputRef.current?.click()}
          className="h-9 shrink-0 rounded-lg px-3 text-xs"
        >
          {compressing ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Upload className="size-3.5" />
          )}
          <span>Upload</span>
        </Button>
      </div>

      {error && <p className="text-[11px] font-medium text-destructive">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
