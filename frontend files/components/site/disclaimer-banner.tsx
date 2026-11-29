import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DISCLAIMER_SHORT } from '@/lib/constants';

interface DisclaimerBannerProps {
  text?: string;
  className?: string;
  variant?: 'default' | 'strong';
}

export function DisclaimerBanner({
  text = DISCLAIMER_SHORT,
  className,
  variant = 'default',
}: DisclaimerBannerProps) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
        variant === 'strong'
          ? 'border-warning/30 bg-warning-soft text-foreground'
          : 'border-border bg-muted/50 text-muted-foreground',
        className
      )}
    >
      <AlertTriangle
        className={cn(
          'mt-0.5 h-4 w-4 flex-shrink-0',
          variant === 'strong' ? 'text-warning' : 'text-muted-foreground'
        )}
      />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}
