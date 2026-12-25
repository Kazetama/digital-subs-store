import type * as React from "react";
import {
  Briefcase,
  Cloud,
  Code2,
  Film,
  Gamepad2,
  GraduationCap,
  LayoutGrid,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Tv,
} from "lucide-react";

export interface CategoryIconOption {
  readonly key: string;
  readonly label: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

export const CATEGORY_ICON_OPTIONS: readonly CategoryIconOption[] = [
  { key: "grid", label: "Umum", icon: LayoutGrid },
  { key: "sparkles", label: "AI", icon: Sparkles },
  { key: "film", label: "Streaming", icon: Film },
  { key: "tv", label: "Video / TV", icon: Tv },
  { key: "palette", label: "Desain", icon: Palette },
  { key: "music", label: "Musik", icon: Music },
  { key: "briefcase", label: "Office / Kerja", icon: Briefcase },
  { key: "graduation-cap", label: "Edukasi", icon: GraduationCap },
  { key: "shield-check", label: "VPN / Keamanan", icon: ShieldCheck },
  { key: "code", label: "Developer", icon: Code2 },
  { key: "cloud", label: "Cloud Storage", icon: Cloud },
  { key: "gamepad", label: "Gaming", icon: Gamepad2 },
];

export function getCategoryIcon(
  iconKey: string
): React.ComponentType<{ className?: string }> {
  return (
    CATEGORY_ICON_OPTIONS.find((item) => item.key === iconKey)?.icon ??
    LayoutGrid
  );
}
