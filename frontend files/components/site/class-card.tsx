import Image from 'next/image';
import { cn } from '@/lib/utils';
import { CLASS_INFOS } from '@/lib/constants';
import type { ClassName } from '@/lib/types';

const ACCENT_MAP = {
  amber: 'border-amber/30 bg-amber-soft/60 text-amber',
  warning: 'border-warning/30 bg-warning-soft/60 text-warning',
  success: 'border-success/30 bg-success-soft/60 text-success',
  teal: 'border-primary/30 bg-primary-soft/60 text-primary',
} as const;

const DOT_MAP = {
  amber: 'bg-amber',
  warning: 'bg-warning',
  success: 'bg-success',
  teal: 'bg-primary',
} as const;

interface ClassCardProps {
  name: ClassName;
  className?: string;
  compact?: boolean;
}

export function ClassCard({ name, className, compact }: ClassCardProps) {
  const info = CLASS_INFOS[name];
  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md',
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={info.illustration}
          alt={`Illustrative representation of ${info.name} patterns`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 25vw"
        />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              DOT_MAP[info.accent]
            )}
          />
          <h3 className="font-display text-base font-semibold text-foreground">
            {info.name}
          </h3>
        </div>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {info.short}
        </p>
        {!compact && (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {info.description}
          </p>
        )}
        {!compact && (
          <ul className="mt-3 space-y-1.5">
            {info.visualPatterns.map((p) => (
              <li
                key={p}
                className="flex items-start gap-2 text-xs text-muted-foreground"
              >
                <span
                  className={cn(
                    'mt-1.5 h-1 w-1 flex-shrink-0 rounded-full',
                    DOT_MAP[info.accent]
                  )}
                />
                {p}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function ClassBadge({
  name,
  className,
}: {
  name: ClassName;
  className?: string;
}) {
  const info = CLASS_INFOS[name];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        ACCENT_MAP[info.accent],
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT_MAP[info.accent])} />
      {info.name}
    </span>
  );
}
