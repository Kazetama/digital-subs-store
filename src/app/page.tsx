import { Suspense } from "react";

import { PageShell } from "@/components/common/page-shell";
import { HomeStorefront } from "@/components/features/home/home-storefront";
import { Skeleton } from "@/components/ui/skeleton";
import { getStorefrontHomeData } from "@/lib/server/storefront";

function HomeSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <Skeleton className="h-15 w-full rounded-2xl" />
      <Skeleton className="h-[260px] w-full rounded-3xl sm:h-[360px]" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 md:grid-cols-4 xl:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function LiveHomeStorefront() {
  const data = await getStorefrontHomeData();
  return <HomeStorefront {...data} />;
}

export default function Home() {
  return (
    <PageShell>
      <Suspense fallback={<HomeSkeleton />}>
        <LiveHomeStorefront />
      </Suspense>
    </PageShell>
  );
}
