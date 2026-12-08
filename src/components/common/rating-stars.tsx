import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface RatingStarsProps {
  readonly rating: number;
  readonly max?: number;
  readonly sizeClassName?: string;
}

export function RatingStars({
  rating,
  max = 5,
  sizeClassName = "size-3",
}: RatingStarsProps) {
  const filledCount = Math.round(rating);

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            sizeClassName,
            i < filledCount
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/30"
          )}
        />
      ))}
    </div>
  );
}
