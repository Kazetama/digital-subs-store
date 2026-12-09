import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface TablePaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly totalItems: number;
  readonly pageSize: number;
  readonly pageSizeOptions?: readonly number[];
  readonly onPageSizeChange?: (size: number) => void;
  readonly itemLabel?: string;
  readonly onPageChange: (page: number) => void;
}

const DEFAULT_PAGE_SIZE_OPTIONS: readonly number[] = [10, 15, 20];

export function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageSizeChange,
  itemLabel = "data",
  onPageChange,
}: TablePaginationProps) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/20 px-5 py-3 text-xs">
      <div className="flex flex-wrap items-center gap-3 text-muted-foreground">
        <p>
          {totalItems === 0 ? (
            <span>0 {itemLabel}</span>
          ) : (
            <>
              Menampilkan{" "}
              <strong className="font-semibold text-foreground">
                {start}&ndash;{end}
              </strong>{" "}
              dari{" "}
              <strong className="font-semibold text-foreground">
                {totalItems}
              </strong>{" "}
              {itemLabel}
            </>
          )}
        </p>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline">Per halaman</span>
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                aria-label="Jumlah data per halaman"
                className="h-7 cursor-pointer appearance-none rounded-lg border border-input bg-background pr-7 pl-2.5 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Halaman sebelumnya"
          className="h-8 rounded-lg px-2.5 text-xs"
        >
          <ChevronLeft className="size-3.5" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </Button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => {
          const isActive = page === currentPage;
          return (
            <Button
              key={page}
              type="button"
              variant={isActive ? "default" : "outline"}
              size="xs"
              onClick={() => onPageChange(page)}
              aria-current={isActive ? "page" : undefined}
              className="size-8 rounded-lg p-0 text-xs font-semibold"
            >
              {page}
            </Button>
          );
        })}

        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Halaman berikutnya"
          className="h-8 rounded-lg px-2.5 text-xs"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
