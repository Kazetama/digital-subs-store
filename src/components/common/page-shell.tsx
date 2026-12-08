import type * as React from "react";

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";

export function PageShell({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background font-sans">
      <AnimatedGridPattern
        width={48}
        height={48}
        numSquares={24}
        maxOpacity={0.18}
        duration={4.5}
        className="[mask-image:radial-gradient(ellipse_90%_75%_at_50%_20%,#000_60%,transparent_100%)]"
      />
      {children}
    </div>
  );
}
