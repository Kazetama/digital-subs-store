import type { TransactionStatus } from "@/types";
import { cn } from "@/lib/utils";

export function StatusPill({
  status,
}: {
  readonly status: TransactionStatus;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-0.5 text-[11px] font-semibold",
        status === "Berhasil"
          ? "border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : status === "Diproses"
            ? "border-amber-500/25 bg-amber-500/15 text-amber-700 dark:text-amber-400"
            : "border-border bg-muted text-muted-foreground"
      )}
    >
      {status}
    </span>
  );
}
