import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Eye, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ClassBadge } from '@/components/site/class-card';
import { cn } from '@/lib/utils';
import type { HistoryEntry } from '@/lib/storage';
import { formatDateTime } from '@/lib/format';

interface ScanCardProps {
  entry: HistoryEntry;
  onDelete: (id: string) => void;
}

export function ScanCard({ entry, onDelete }: ScanCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md sm:flex-row">
      <div className="relative h-40 w-full flex-shrink-0 overflow-hidden bg-muted sm:h-auto sm:w-32">
        {entry.imageThumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.imageThumbnail}
            alt={entry.imageName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <ClassBadge name={entry.prediction} />
          {entry.abstained && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <AlertCircle className="h-3 w-3" /> Low confidence
            </span>
          )}
          <span className="ml-auto rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
            Score {(entry.topScore * 100).toFixed(1)}%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <div>
            <span className="font-medium text-foreground">
              {formatDateTime(entry.createdAt)}
            </span>
          </div>
          <div className="text-right sm:text-left">
            {entry.model} · v{entry.modelVersion}
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2 pt-2">
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link href={`/results/${entry.id}`}>
              <Eye className="h-4 w-4" />
              View result
            </Link>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className={cn('gap-2 text-destructive hover:text-destructive')}
            onClick={() => onDelete(entry.id)}
            aria-label={`Delete scan from ${formatDateTime(entry.createdAt)}`}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
          <span className="ml-auto text-[10px] font-medium uppercase tracking-wide text-muted-foreground/70">
            Demo data
          </span>
        </div>
      </div>
    </article>
  );
}
