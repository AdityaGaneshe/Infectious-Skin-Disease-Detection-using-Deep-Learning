'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  RotateCw,
  Crop,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  Activity,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UploadZone } from '@/components/analyze/upload-zone';
import { QualityChecklist } from '@/components/analyze/quality-checklist';
import { StepIndicator } from '@/components/site/step-indicator';
import { DisclaimerBanner } from '@/components/site/disclaimer-banner';
import {
  rotateDataUrl,
  cropToSquare,
  fileToUploadedImage,
} from '@/lib/image';
import { setPendingResult } from '@/lib/storage';
import type { UploadedImage } from '@/lib/types';
import { SAMPLE_IMAGES } from '@/lib/constants';
import { toast } from 'sonner';

export default function AnalyzePage() {
  const router = useRouter();
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [busy, setBusy] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  useEffect(() => {
    const error = new URLSearchParams(window.location.search).get('error');
    if (!error) return;

    setRunError(
      error === '1'
        ? 'The screening service could not be reached.'
        : error
    );
    toast.error('Screening could not be completed.');
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  const onImage = useCallback((img: UploadedImage) => {
    setImage(img);
  }, []);

  const handleRotate = async () => {
    if (!image) return;
    setBusy(true);
    try {
      const next = await rotateDataUrl(image.dataUrl, 90);
      setImage({
        ...image,
        dataUrl: next,
        rotation: (image.rotation + 90) % 360,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCrop = async () => {
    if (!image) return;
    setBusy(true);
    try {
      const next = await cropToSquare(image.dataUrl);
      setImage({ ...image, dataUrl: next });
      toast.success('Image cropped to a centered square.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = () => {
    setImage(null);
  };

  const handleSample = async () => {
    setBusy(true);
   try {
     const sample = SAMPLE_IMAGES[0];
     const res = await fetch('/assets/sample-lesion-01.svg');
     const blob = await res.blob();
      // Rasterize the bundled SVG so the inference API receives a supported image.
      const dataUrl = await rasterizeDataUrl(await blobToDataUrl(blob));
     const img = await loadImageDim(dataUrl);
      setImage({
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `img-${Date.now()}`,
        name: sample.name,
        size: blob.size,
        type: 'image/jpeg',
        width: img.width,
        height: img.height,
        dataUrl,
        rotation: 0,
      });
      toast.success('Sample image loaded for demonstration.');
    } catch {
      toast.error('Could not load the sample image.');
    } finally {
      setBusy(false);
    }
  };

  const handleRun = () => {
    if (!image) return;
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `scan-${Date.now()}`;
    setPendingResult(id, image);
    router.push('/analyze/loading');
  };

  const canRun = Boolean(image) && !busy;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <StepIndicator current="upload" className="justify-center" />
      </div>

      <div className="mb-8 text-center">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Analyze a skin image
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-muted-foreground">
          Upload a clear, well-lit photo and run a preliminary screening.
          Results are for research awareness only.
        </p>
      </div>

      {runError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Screening could not be completed</p>
            <p className="mt-1 break-words">{runError}</p>
            <p className="mt-2 text-xs">
              Make sure the FastAPI service is running with:
              <code className="ml-1 rounded bg-background px-1.5 py-0.5 font-mono">
                py -3.10 -m uvicorn backend.app:app --port 8000
              </code>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRunError(null)}
            className="text-xs font-medium underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {!image ? (
            <UploadZone onImage={onImage} />
          ) : (
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="relative overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.dataUrl}
                  alt={image.name}
                  className="mx-auto max-h-[420px] w-full object-contain"
                  style={{ transform: `rotate(${image.rotation}deg)` }}
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {image.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {image.width} × {image.height} px ·{' '}
                    {(image.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRotate}
                    disabled={busy}
                    className="gap-2"
                  >
                    <RotateCw className="h-4 w-4" />
                    Rotate
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCrop}
                    disabled={busy}
                    className="gap-2"
                  >
                    <Crop className="h-4 w-4" />
                    Crop
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRemove}
                    className="gap-2 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleSample}
                    disabled={busy}
                    className="gap-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Replace
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSample}
              disabled={busy}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4 text-primary" />
              Try a sample image
            </Button>
            <Button
              size="lg"
              onClick={handleRun}
              disabled={!canRun}
              className="gap-2"
            >
              <Activity className="h-5 w-5" />
              Run screening
            </Button>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
            <ImageIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" />
            <p>
              Please upload a well-lit, focused image of the area of interest.
              Avoid heavy shadows, blur, or unrelated backgrounds.
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <QualityChecklist image={image} />
          <DisclaimerBanner />
        </div>
      </div>
    </div>
  );
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('read failed'));
    reader.readAsDataURL(blob);
  });
}

function loadImageDim(
  dataUrl: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({ width: 800, height: 600 });
    img.src = dataUrl;
  });
}

function rasterizeDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Could not prepare sample image.'));
        return;
      }
      context.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => reject(new Error('Could not prepare sample image.'));
    img.src = dataUrl;
  });
}
