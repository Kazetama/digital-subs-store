import { Skeleton } from "@/components/ui/skeleton";

export function ProductDetailSkeleton() {
  return (
    <div className="relative z-10 flex-1">
      <div className="border-b border-border/60 bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <Skeleton className="mb-5 h-7 w-36 rounded-full" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Skeleton className="size-20 shrink-0 rounded-2xl sm:size-24" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-8 w-56 rounded-lg" />
              <Skeleton className="h-4 w-full max-w-xl rounded" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-36 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
            <Skeleton className="h-56 w-full rounded-xl" />
          </div>
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
