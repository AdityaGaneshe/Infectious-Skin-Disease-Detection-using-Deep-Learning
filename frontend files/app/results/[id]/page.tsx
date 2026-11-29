'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Download,
  Save,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Stethoscope,
  Clock,
  Cpu,
  RotateCcw,
  Info,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ScoreChart } from '@/components/results/score-chart';
import { ResultToneBadge, classTone, neutralTone } from '@/components/results/result-tone';
import { StepIndicator } from '@/components/site/step-indicator';
import { DisclaimerBanner } from '@/components/site/disclaimer-banner';
import { ClassBadge } from '@/components/site/class-card';
import {
  getCachedResult,
  getHistoryEntry,
  saveToHistory,
} from '@/lib/storage';
import type { ScreeningResult } from '@/lib/types';
import { CLASS_INFOS } from '@/lib/constants';
import { formatMs, formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function ResultPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const [result, setResult] = useState<ScreeningResult | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const cached = getCachedResult(id);
    if (cached) {
      setResult(cached);
      return;
    }
    const hist = getHistoryEntry(id);
    if (hist) {
      setResult({
        id: hist.id,
        prediction: hist.prediction,
        scores: {
          Chickenpox: 0,
          Measles: 0,
          Monkeypox: 0,
          Normal: 0,
          [hist.prediction]: hist.topScore,
        } as ScreeningResult['scores'],
        model: hist.model,
        modelVersion: hist.modelVersion,
        abstained: hist.abstained,
        processingTimeMs: hist.processingTimeMs,
        createdAt: hist.createdAt,
        imageThumbnail: hist.imageThumbnail,
        imageName: hist.imageName,
         topScore: hist.topScore,
         mock: hist.mock,
       });
      return;
    }
    setNotFound(true);
  }, [id]);

  const handleSave = () => {
    if (!result) return;
    saveToHistory(result);
    toast.success('Result saved to local history.');
  };

  const handleDownload = () => {
    if (!result) return;
    const summary = buildSummary(result);
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skinscreen-summary-${result.id.slice(0, 8)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Summary downloaded.');
  };

  if (notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <Info className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-foreground">
          This result is no longer available
        </h1>
        <p className="mt-2 text-muted-foreground">
          Demo results are stored temporarily in your browser. Run a new
          screening to generate a fresh result.
        </p>
        <Button asChild className="mt-6 gap-2">
          <Link href="/analyze">
            <Activity className="h-4 w-4" />
            Analyze another image
          </Link>
        </Button>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-muted-foreground">Loading result…</p>
      </div>
    );
  }

  const tone = result.abstained ? neutralTone() : classTone(result.prediction);
  const info = CLASS_INFOS[result.prediction];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <StepIndicator current="result" className="justify-center" />
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Screening result
        </h1>
        <span className="text-xs text-muted-foreground">
          {formatDateTime(result.createdAt)}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Result card */}
        <div className="lg:col-span-3">
          <div
            className={cn(
              'rounded-2xl border p-6 shadow-sm sm:p-8',
              tone.wrap
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Most consistent with
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {result.abstained ? 'Uncertain' : info.name}
              </h2>
              <ResultToneBadge
                name={result.prediction}
                abstained={result.abstained}
              />
            </div>

            {!result.abstained && (
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
                {info.description}
              </p>
            )}

            {/* Top score */}
            <div className="mt-6 rounded-xl border border-border/70 bg-background/70 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Model score
                </span>
                <span className="font-display text-2xl font-bold text-foreground">
                  {((result.topScore ?? 0) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn('h-full rounded-full', tone.bar)}
                  style={{
                    width: `${Math.max(2, (result.topScore ?? 0) * 100)}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Uncalibrated model output — not a medical probability.
              </p>
            </div>

            {/* Abstained message */}
            {result.abstained && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-background/70 p-4 text-sm">
                <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning" />
                <p className="leading-relaxed text-foreground">
                  The model could not produce a reliable screening signal. Try a
                  clearer image or consult a qualified healthcare professional.
                </p>
              </div>
            )}

            {/* Metadata */}
            <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <MetaItem
                icon={<Cpu className="h-4 w-4" />}
                label="Model"
                value={result.model}
              />
              <MetaItem
                icon={<Info className="h-4 w-4" />}
                label="Version"
                value={`v${result.modelVersion}`}
              />
              <MetaItem
                icon={<Clock className="h-4 w-4" />}
                label="Processing time"
                value={formatMs(result.processingTimeMs)}
              />
            </dl>
          </div>

          {/* Score chart */}
          <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display text-base font-semibold text-foreground">
              Model scores by class
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Relative output of the classifier across all four categories.
            </p>
            <div className="mt-4">
              <ScoreChart result={result} />
            </div>
          </div>
        </div>

        {/* Image + actions */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative aspect-square w-full bg-muted">
              {result.imageThumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.imageThumbnail}
                  alt={result.imageName ?? 'Analyzed image'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Image unavailable
                </div>
              )}
            </div>
            <div className="p-4">
              <p className="truncate text-sm font-medium text-foreground">
                {result.imageName ?? 'Analyzed image'}
              </p>
              <div className="mt-2">
                <ClassBadge name={result.prediction} />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button asChild className="gap-2">
              <Link href="/analyze">
                <RotateCcw className="h-4 w-4" />
                Analyze another image
              </Link>
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={handleDownload}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download summary
              </Button>
              <Button
                variant="outline"
                onClick={handleSave}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Save result
              </Button>
            </div>
          </div>

          <DisclaimerBanner variant="strong" />

          <div className="rounded-xl border border-border bg-secondary/50 p-4 text-sm">
            <div className="flex items-center gap-2 font-medium text-foreground">
              <Stethoscope className="h-4 w-4 text-primary" />
              Talk to a healthcare professional
            </div>
            <p className="mt-1.5 text-muted-foreground">
              This screening does not replace clinical assessment. If you have a
              concern, consult a qualified provider.
            </p>
            <Link
              href="/learn"
              className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Learn about these conditions
            </Link>
          </div>
        </div>
      </div>

      {/* How to interpret */}
      <div className="mt-8">
        <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-6 shadow-sm">
          <AccordionItem value="interpret" className="border-0">
            <AccordionTrigger className="text-left hover:no-underline">
              <span className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
                <Info className="h-4 w-4 text-primary" />
                How to interpret this result
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                <strong className="text-foreground">Most consistent with</strong>{' '}
                means the image is visually closest to this category according to
                the model. It is not a diagnosis.
              </p>
              <p>
                <strong className="text-foreground">Model score</strong> is an
                uncalibrated classifier output. A high score means the model is
                more confident in the match, not that a condition is present or
                that any treatment is needed.
              </p>
              <p>
                <strong className="text-foreground">Low confidence</strong> means
                the model could not separate the classes reliably. This can
                happen with blurry, dark, or atypical images.
              </p>
              <p>
                Performance is based on the project test set and should not be
                generalized to every camera, skin tone, image condition, or
                population.
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        {result.mock
          ? 'Demo data — this result was produced by a mock service for demonstration.'
          : 'Live model inference — scores are uncalibrated outputs and not medical probabilities.'}
      </p>
    </div>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <span className="text-muted-foreground/70">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1 text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}

function buildSummary(r: ScreeningResult): string {
  const lines = [
    'SkinScreen AI — Screening Summary (Demo Data)',
    '=============================================',
    '',
    `Result ID: ${r.id}`,
    `Date: ${formatDateTime(r.createdAt)}`,
    `Most consistent with: ${r.abstained ? 'Uncertain (abstained)' : r.prediction}`,
    `Model score: ${((r.topScore ?? 0) * 100).toFixed(1)}%`,
    `Abstained: ${r.abstained ? 'Yes' : 'No'}`,
    `Model: ${r.model} v${r.modelVersion}`,
    `Processing time: ${formatMs(r.processingTimeMs)}`,
    '',
    'Model scores by class:',
    ...Object.entries(r.scores).map(
      ([k, v]) => `  - ${k}: ${(v * 100).toFixed(1)}%`
    ),
    '',
    'DISCLAIMER:',
    'This is a preliminary research screening, not a medical diagnosis.',
    'Model scores are uncalibrated outputs and do not represent medical probabilities.',
    'Always consult a qualified healthcare professional.',
  ];
  return lines.join('\n');
}
