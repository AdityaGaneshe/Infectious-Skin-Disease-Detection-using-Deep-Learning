'use client';

import { Check, X, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UploadedImage, QualityCheck } from '@/lib/types';
import { MAX_FILE_SIZE_MB } from '@/lib/constants';

export function buildQualityChecks(image: UploadedImage | null): QualityCheck[] {
  if (!image) return [];
  return [
    {
      label: 'File type supported',
      ok: ['image/jpeg', 'image/png', 'image/jpg'].includes(image.type),
      detail: 'JPG or PNG',
    },
    {
      label: 'Within size limit',
      ok: image.size <= MAX_FILE_SIZE_MB * 1024 * 1024,
      detail: `${(image.size / 1024 / 1024).toFixed(2)} MB of ${MAX_FILE_SIZE_MB} MB`,
    },
    {
      label: 'Image decoded successfully',
      ok: image.width > 0 && image.height > 0,
      detail: `${image.width} × ${image.height} px`,
    },
    {
      label: 'Reasonable resolution',
      ok: image.width >= 128 && image.height >= 128,
      detail:
        image.width >= 128 && image.height >= 128
          ? 'At least 128 px on each side'
          : 'Images smaller than 128 px may lack detail',
    },
  ];
}

export function QualityChecklist({ image }: { image: UploadedImage | null }) {
  const checks = buildQualityChecks(image);
  const allOk = checks.length > 0 && checks.every((c) => c.ok);

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">
          Image quality checklist
        </h3>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Basic file checks only. This does not validate medical image quality.
      </p>

      <ul className="mt-3 space-y-2">
        {checks.map((c) => (
          <li key={c.label} className="flex items-center gap-2 text-sm">
            <span
              className={cn(
                'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full',
                c.ok
                  ? 'bg-success-soft text-success'
                  : 'bg-warning-soft text-warning'
              )}
            >
              {c.ok ? (
                <Check className="h-3 w-3" />
              ) : (
                <X className="h-3 w-3" />
              )}
            </span>
            <span className="text-foreground">{c.label}</span>
            <span className="ml-auto text-xs text-muted-foreground">
              {c.detail}
            </span>
          </li>
        ))}
      </ul>

      {allOk && (
        <p className="mt-3 rounded-md bg-success-soft px-3 py-2 text-xs font-medium text-success">
          Basic checks passed. Make sure the image is well-lit and in focus.
        </p>
      )}
    </div>
  );
}
