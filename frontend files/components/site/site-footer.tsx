import Link from 'next/link';
import { ScanLine } from 'lucide-react';
import { DISCLAIMER_SHORT } from '@/lib/constants';

const FOOTER_LINKS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Methodology', href: '/research' },
  { label: 'Disclaimer', href: '/disclaimer' },
  { label: 'Learn', href: '/learn' },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background-secondary">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ScanLine className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="font-display text-base font-semibold text-foreground">
                SkinScreen AI
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {DISCLAIMER_SHORT}
            </p>
          </div>

          <nav
            className="flex flex-wrap gap-x-6 gap-y-2"
            aria-label="Footer"
          >
            {FOOTER_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-ring rounded"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex sm:items-center sm:justify-between">
          <p>Research prototype. Demo data. Not a medical device.</p>
          <p className="mt-2 sm:mt-0">
            © {new Date().getFullYear()} SkinScreen AI — for research use only.
          </p>
        </div>
      </div>
    </footer>
  );
}
