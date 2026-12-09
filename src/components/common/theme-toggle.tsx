"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  readonly className?: string;
  readonly variant?: "ghost" | "outline" | "secondary";
}

export function ThemeToggle({
  className,
  variant = "ghost",
}: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <Button
      type="button"
      variant={variant}
      size="icon"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className={cn("size-9 shrink-0 rounded-full", className)}
    >
      {mounted ? (
        resolvedTheme === "dark" ? (
          <Sun className="size-4.5 text-amber-400 transition-transform duration-200" />
        ) : (
          <Moon className="size-4.5 text-foreground transition-transform duration-200" />
        )
      ) : (
        <Moon className="size-4.5 opacity-50" />
      )}
    </Button>
  );
}
