import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, ArrowRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/site/page-header';
import { DisclaimerBanner } from '@/components/site/disclaimer-banner';
import { CLASS_INFOS } from '@/lib/constants';
import type { ClassName } from '@/lib/types';
import { cn } from '@/lib/utils';

const ORDER: ClassName[] = ['Chickenpox', 'Measles', 'Monkeypox', 'Normal'];

const ACCENT_BAR = {
  amber: 'bg-amber',
  warning: 'bg-warning',
  success: 'bg-success',
  teal: 'bg-primary',
} as const;

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <PageHeader
        eyebrow="Education"
        title="Understanding the supported categories"
        description="General, educational information about the patterns this tool is trained to recognize. This is not medical advice and is not a substitute for professional care."
      />

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {ORDER.map((name) => {
          const info = CLASS_INFOS[name];
          return (
            <article
              key={name}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
                <Image
                  src={info.illustration}
                  alt={`Illustrative representation of ${info.name} patterns`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <span
                  className={cn(
                    'absolute left-4 top-4 h-1.5 w-10 rounded-full',
                    ACCENT_BAR[info.accent]
                  )}
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-display text-xl font-semibold text-foreground">
                  {info.name}
                </h2>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {info.short}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {info.description}
                </p>

                <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-foreground">
                  General visual patterns
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {info.visualPatterns.map((p) => (
                    <li
                      key={p}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <span
                        className={cn(
                          'mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full',
                          ACCENT_BAR[info.accent]
                        )}
                      />
                      {p}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-start gap-2 rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
                  <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" />
                  <p>
                    This is educational information, not medical advice. Patterns
                    vary widely and cannot be matched to a diagnosis from a
                    photo alone.
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-10">
        <DisclaimerBanner />
      </div>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-secondary/40 p-8 text-center sm:flex-row">
        <div className="flex items-center gap-2 text-foreground">
          <BookOpen className="h-5 w-5 text-primary" />
          <span className="font-medium">Want to see how the model performs?</span>
        </div>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/research">
            View research dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
