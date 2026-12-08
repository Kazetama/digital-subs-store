import Link from "next/link";
import { Layers } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  readonly showBadge?: boolean;
  readonly size?: "sm" | "md";
  readonly onClick?: () => void;
}

export function BrandLogo({
  showBadge = false,
  size = "md",
  onClick,
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 select-none"
      aria-label="subapps beranda"
    >
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105",
          size === "sm" ? "size-8 rounded-lg" : "size-9 rounded-xl"
        )}
      >
        <Layers className={size === "sm" ? "size-4" : "size-4.5"} />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-lg font-bold tracking-tight text-foreground">
          subapps
        </span>
        {showBadge && (
          <Badge
            variant="secondary"
            className="hidden h-4 px-1.5 text-[10px] font-semibold uppercase tracking-wider sm:inline-flex"
          >
            Store
          </Badge>
        )}
      </div>
    </Link>
  );
}
