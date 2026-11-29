'use client';

import { useCallback, useRef, useState } from 'react';
import { UploadCloud, Camera, FileImage, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  ACCEPTED_EXTENSIONS,
  MAX_FILE_SIZE_MB,
} from '@/lib/constants';
import { validateFile, fileToUploadedImage } from '@/lib/image';
import type { UploadedImage } from '@/lib/types';

interface UploadZoneProps {
  onImage: (image: UploadedImage) => void;
  className?: string;
}

export function UploadZone({ onImage, className }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      const result = validateFile(file);
      if (!result.ok) {
        setError(result.reason ?? 'This file could not be used.');
        return;
      }
      try {
        setLoading(true);
        const img = await fileToUploadedImage(file);
        onImage(img);
      } catch {
        setError('This image could not be read. Try a different file.');
      } finally {
        setLoading(false);
      }
    },
    [onImage]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className={cn('w-full', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a skin image by clicking or dragging a file here"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'relative flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors focus-ring',
          dragging
            ? 'border-primary bg-primary-soft/50'
            : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/40'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <UploadCloud className="h-7 w-7" />
        </div>
        <p className="mt-4 text-base font-medium text-foreground">
          Drag &amp; drop a skin image here
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          or choose a file from your device
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            size="sm"
            className="gap-2"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            <FileImage className="h-4 w-4" />
            Browse files
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="gap-2 sm:hidden"
            onClick={(e) => {
              e.stopPropagation();
              cameraRef.current?.click();
            }}
          >
            <Camera className="h-4 w-4" />
            Use camera
          </Button>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          JPG, JPEG, or PNG · up to {MAX_FILE_SIZE_MB} MB
        </p>

        {loading && (
          <p className="mt-3 text-sm font-medium text-primary">
            Reading image…
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
}
