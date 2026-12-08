import * as React from "react";
import { cn } from "@/lib/utils";

export interface AnimatedGridPatternProps
  extends React.SVGProps<SVGSVGElement> {
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  strokeDasharray?: string | number;
  numSquares?: number;
  maxOpacity?: number;
  duration?: number;
  className?: string;
}

/**
 * Lightweight, GPU-composited animated SVG grid background.
 * Uses deterministic coordinates and pure CSS opacity keyframes so it stays
 * smooth (60fps) without React re-renders or hydration mismatches.
 */
export function AnimatedGridPattern({
  width = 48,
  height = 48,
  x = -1,
  y = -1,
  strokeDasharray = 0,
  numSquares = 24,
  maxOpacity = 0.22,
  duration = 4.5,
  className,
  ...props
}: AnimatedGridPatternProps) {
  const id = React.useId();

  const squares = React.useMemo(() => {
    const cols = 28;
    const rows = 14;
    return Array.from({ length: numSquares }, (_, i) => {
      const col = (i * 17 + 3) % cols;
      const row = (i * 11 + 5) % rows;
      const itemDelay = ((i * 0.65) % (duration * 1.4)).toFixed(2);
      const itemDuration = (duration + ((i % 5) - 2) * 0.55).toFixed(2);
      return {
        id: i,
        col,
        row,
        delay: `${itemDelay}s`,
        duration: `${itemDuration}s`,
      };
    });
  }, [numSquares, duration]);

  return (
    <svg
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full fill-foreground/15 stroke-foreground/[0.06] dark:fill-foreground/20 dark:stroke-foreground/[0.08]",
        className
      )}
      {...props}
    >
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <path
            d={`M.5 ${height}V.5H${width}`}
            fill="none"
            strokeDasharray={strokeDasharray}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      <svg x={x} y={y} className="overflow-visible">
        {squares.map((sq) => (
          <rect
            key={sq.id}
            width={width - 1}
            height={height - 1}
            x={sq.col * width + 1}
            y={sq.row * height + 1}
            strokeWidth="0"
            className="animate-grid-square"
            style={
              {
                opacity: 0,
                "--grid-max-opacity": maxOpacity,
                "--grid-duration": sq.duration,
                "--grid-delay": sq.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </svg>
    </svg>
  );
}
