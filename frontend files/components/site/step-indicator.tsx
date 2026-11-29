import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StepId = 'upload' | 'review' | 'result';

const STEPS: { id: StepId; label: string }[] = [
  { id: 'upload', label: 'Upload' },
  { id: 'review', label: 'Review' },
  { id: 'result', label: 'Result' },
];

export function StepIndicator({
  current,
  className,
}: {
  current: StepId;
  className?: string;
}) {
  const currentIndex = STEPS.findIndex((s) => s.id === current);
  return (
    <ol
      className={cn('flex items-center gap-2 sm:gap-3', className)}
      aria-label="Progress"
    >
      {STEPS.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={step.id} className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors',
                  done && 'bg-primary text-primary-foreground',
                  active && 'bg-primary text-primary-foreground ring-4 ring-primary-soft',
                  !done && !active && 'bg-muted text-muted-foreground border border-border'
                )}
                aria-current={active ? 'step' : undefined}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span
                className={cn(
                  'text-sm font-medium',
                  active ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <span
                className={cn(
                  'h-px w-6 sm:w-12',
                  done ? 'bg-primary' : 'bg-border'
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
