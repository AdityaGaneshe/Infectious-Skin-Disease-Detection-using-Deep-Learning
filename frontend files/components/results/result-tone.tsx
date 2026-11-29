import { cn } from '@/lib/utils';
import type { ClassName } from '@/lib/types';
import { CLASS_INFOS } from '@/lib/constants';

const TONE = {
  success: {
    wrap: 'border-success/40 bg-success-soft',
    badge: 'bg-success text-success-foreground',
    label: 'text-success',
    bar: 'bg-success',
  },
  amber: {
    wrap: 'border-amber/40 bg-amber-soft',
    badge: 'bg-amber text-amber-foreground',
    label: 'text-amber',
    bar: 'bg-amber',
  },
  warning: {
    wrap: 'border-warning/40 bg-warning-soft',
    badge: 'bg-warning text-warning-foreground',
    label: 'text-warning',
    bar: 'bg-warning',
  },
  neutral: {
    wrap: 'border-border bg-muted',
    badge: 'bg-muted-foreground text-background',
    label: 'text-muted-foreground',
    bar: 'bg-muted-foreground',
  },
  teal: {
    wrap: 'border-primary/40 bg-primary-soft',
    badge: 'bg-primary text-primary-foreground',
    label: 'text-primary',
    bar: 'bg-primary',
  },
} as const;

export function classTone(name: ClassName) {
  return TONE[CLASS_INFOS[name].accent];
}

export function neutralTone() {
  return TONE.neutral;
}

export function ResultToneBadge({
  name,
  abstained,
  className,
}: {
  name: ClassName;
  abstained: boolean;
  className?: string;
}) {
  const tone = abstained ? TONE.neutral : classTone(name);
  const label = abstained ? 'Low confidence' : CLASS_INFOS[name].name;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold',
        tone.badge,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {label}
    </span>
  );
}
