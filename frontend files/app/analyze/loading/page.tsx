'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2, X, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StepIndicator } from '@/components/site/step-indicator';
import { LOADING_STEPS } from '@/lib/constants';
import { analyzeImage } from '@/lib/api';
import {
  getPendingImage,
  clearPending,
  cacheResult,
  saveToHistory,
} from '@/lib/storage';
import type { UploadedImage } from '@/lib/types';

export default function LoadingPage() {
  const router = useRouter();
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [id, setId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    const pending = getPendingImage();
    if (!pending) {
      router.replace('/analyze');
      return;
    }
    setImage(pending.image);
    setId(pending.id);

    if (startedRef.current) return;
    startedRef.current = true;

    analyzeImage(
      { image: pending.image },
      { onProgress: (step) => setCurrentStep(step) }
    )
      .then((res) => {
        const result = {
          id: res.id,
          prediction: res.prediction,
          scores: res.scores,
          model: res.model,
          modelVersion: res.modelVersion,
          abstained: res.abstained,
          processingTimeMs: res.processingTimeMs,
          createdAt: res.createdAt,
          imageThumbnail: res.imageThumbnail,
           imageName: res.imageName,
           topScore: res.topScore,
           mock: res.mock,
         };
        cacheResult(result);
        saveToHistory(result);
        setDone(true);
        // Use the result id, not the pending id, for the results page.
        setTimeout(() => router.replace(`/results/${res.id}`), 350);
      })
      .catch((error: unknown) => {
        clearPending();
        const message =
          error instanceof Error
            ? error.message
            : 'The screening could not be completed.';
        router.replace(`/analyze?error=${encodeURIComponent(message)}`);
      });
  }, [router]);

  const handleCancel = () => {
    clearPending();
    router.push('/analyze');
  };

  if (!image) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Preparing your screening…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <StepIndicator current="result" className="justify-center" />
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.dataUrl}
              alt={image.name}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 h-px bg-primary/70 animate-scan-line" />
          </div>

          <div>
            <h1 className="font-display text-xl font-semibold text-foreground">
              Analyzing your image
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              This may take a few seconds. Please keep this page open.
            </p>
          </div>

          {/* Progress steps */}
          <ol className="w-full max-w-sm space-y-3 text-left">
            {LOADING_STEPS.map((label, i) => {
              const stepNum = i + 1;
              const isDone = done || currentStep > stepNum;
              const isActive = !done && currentStep === stepNum;
              const isPending = currentStep < stepNum;
              return (
                <li
                  key={label}
                  className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5"
                >
                  <span
                    className={
                      'flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold ' +
                      (isDone
                        ? 'bg-primary text-primary-foreground'
                        : isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground')
                    }
                  >
                    {isDone ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : isActive ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      stepNum
                    )}
                  </span>
                  <span
                    className={
                      'text-sm ' +
                      (isPending ? 'text-muted-foreground' : 'text-foreground')
                    }
                  >
                    {label}
                  </span>
                  {isActive && (
                    <ScanLine className="ml-auto h-4 w-4 text-primary/60" />
                  )}
                </li>
              );
            })}
          </ol>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="gap-2 text-muted-foreground"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
