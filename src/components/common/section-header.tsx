import type * as React from "react";

interface SectionHeaderProps {
  readonly id?: string;
  readonly title: string;
  readonly description?: string;
  readonly action?: React.ReactNode;
}

export function SectionHeader({
  id,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2
          id={id}
          className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
        >
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
