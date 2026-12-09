"use client";

import * as React from "react";
import { ImageIcon, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ImageFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly aspect: "square" | "banner";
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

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
          aspect === "square" ? "size-28" : "h-28 w-full"
        )}
      >
        {value ? (
          <>
            <div
              role="img"
              aria-label={label}
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url("${value}")` }}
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
            <ImageIcon className="size-5 text-muted-foreground/60" />
            <span className="text-[10px] text-muted-foreground">
              Belum ada gambar
            </span>
            <Button
              type="button"
              variant="secondary"
              size="xs"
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
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... atau pilih file di atas"
          className="h-9 flex-1 rounded-lg text-xs"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="h-9 shrink-0 rounded-lg px-3 text-xs"
        >
          <Upload className="size-3.5" />
          <span>Upload</span>
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
