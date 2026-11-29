'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Cpu, Target, Crosshair, Radar, Award, Info } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { DisclaimerBanner } from '@/components/site/disclaimer-banner';
import {
  MODEL_METRICS,
  DATASET_SUMMARY,
  PREPROCESSING,
  MODEL_NAME,
  TEST_ACCURACY,
  MACRO_F1,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

const METRIC_CARDS = [
  {
    icon: Target,
    label: 'Accuracy',
    value: `${TEST_ACCURACY}%`,
  },
  {
    icon: Crosshair,
    label: 'Macro precision',
    value: '90.5%',
  },
  {
    icon: Radar,
    label: 'Macro recall',
    value: '93.0%',
  },
  {
    icon: Award,
    label: 'Macro-F1',
    value: `${MACRO_F1}%`,
  },
];

type MetricKey = 'accuracy' | 'precision' | 'recall' | 'macroF1';
const METRIC_LABELS: Record<MetricKey, string> = {
  accuracy: 'Accuracy',
  precision: 'Precision',
  recall: 'Recall',
  macroF1: 'Macro-F1',
};

export default function ResearchPage() {
  const [metric, setMetric] = useState<MetricKey>('accuracy');

  const chartData = MODEL_METRICS.map((m) => ({
    name: m.name,
    value: m[metric],
    selected: m.selected,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <PageHeader
        eyebrow="Model performance"
        title="Research & model insights"
        description="Evaluation results from the project test set. These figures describe the research classifier and should not be generalized beyond this dataset."
      />

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary-soft/40 px-4 py-3 text-sm">
        <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
        <p className="text-foreground">
          <strong>Selected model:</strong> {MODEL_NAME}, highlighted below.
        </p>
      </div>

      {/* Metric cards */}
      <section className="mt-8">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Headline metrics
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {METRIC_CARDS.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-primary">
                <m.icon className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {m.label}
                </span>
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-foreground">
                {m.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Model comparison table + chart */}
      <section className="mt-12">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Model comparison
        </h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-left">
                    <th className="px-4 py-3 font-semibold text-foreground">
                      Model
                    </th>
                    <th className="px-3 py-3 text-right font-semibold text-foreground">
                      Accuracy
                    </th>
                    <th className="px-3 py-3 text-right font-semibold text-foreground">
                      Precision
                    </th>
                    <th className="px-3 py-3 text-right font-semibold text-foreground">
                      Recall
                    </th>
                    <th className="px-4 py-3 text-right font-semibold text-foreground">
                      Macro-F1
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {MODEL_METRICS.map((m) => (
                    <tr
                      key={m.name}
                      className={cn(
                        'border-b border-border/60 last:border-0',
                        m.selected && 'bg-primary-soft/40'
                      )}
                    >
                      <td className="px-4 py-3 font-medium text-foreground">
                        <span className="flex items-center gap-2">
                          {m.name}
                          {m.selected && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
                              <Cpu className="h-3 w-3" />
                              Selected
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-foreground">
                        {m.accuracy.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-foreground">
                        {m.precision.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-foreground">
                        {m.recall.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums font-semibold text-foreground">
                        {m.macroF1.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                Compare by metric
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(METRIC_LABELS) as MetricKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMetric(key)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-ring',
                      metric === key
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:text-foreground'
                    )}
                    aria-pressed={metric === key}
                  >
                    {METRIC_LABELS[key]}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, bottom: 8, left: -16 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="hsl(42 20% 88%)"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: 'hsl(215 14% 42%)' }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    angle={-12}
                    textAnchor="end"
                    height={56}
                  />
                  <YAxis
                    domain={[70, 100]}
                    tick={{ fontSize: 11, fill: 'hsl(215 14% 42%)' }}
                    tickFormatter={(v) => `${v}%`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'hsl(42 24% 93%)' }}
                    formatter={(v: number) => [`${v}%`, METRIC_LABELS[metric]]}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid hsl(42 20% 88%)',
                      fontSize: 13,
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {chartData.map((entry, i) => (
                      <Cell
                        key={`c-${i}`}
                        fill={
                          entry.selected
                            ? 'hsl(178 32% 36%)'
                            : 'hsl(205 45% 55%)'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              The selected model ({MODEL_NAME}) is shown in teal.
            </p>
          </div>
        </div>
      </section>

      {/* Confusion matrix */}
      <section className="mt-12">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Confusion matrix — DenseNet121
        </h2>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
          <div className="mx-auto max-w-2xl">
            <Image
              src="/assets/confusion-matrix.svg"
              alt="Confusion matrix for DenseNet121 on the project test set"
              width={640}
              height={640}
              className="h-auto w-full"
            />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Rows are true labels, columns are predicted labels. Darker teal
            cells indicate more samples.
          </p>
        </div>
      </section>

      {/* Training curves */}
      <section className="mt-12">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">
          Training curves
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <Image
              src="/assets/training-curves-accuracy.svg"
              alt="Training and validation accuracy across 30 epochs"
              width={800}
              height={520}
              className="h-auto w-full"
            />
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <Image
              src="/assets/training-curves-loss.svg"
              alt="Training and validation loss across 30 epochs"
              width={800}
              height={520}
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>

      {/* Dataset + preprocessing */}
      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="font-display text-base font-semibold text-foreground">
            Dataset summary
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Total processed images and their splits.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label="Total images" value={DATASET_SUMMARY.total} />
            <Stat label="Training" value={DATASET_SUMMARY.train} />
            <Stat label="Validation" value={DATASET_SUMMARY.validation} />
            <Stat label="Test" value={DATASET_SUMMARY.test} />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="font-display text-base font-semibold text-foreground">
            Preprocessing summary
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Pipeline applied before inference.
          </p>
          <dl className="mt-4 space-y-2.5">
            {PREPROCESSING.map((p) => (
              <div
                key={p.label}
                className="flex items-center justify-between gap-3 border-b border-border/50 pb-2.5 last:border-0 last:pb-0"
              >
                <dt className="text-sm text-muted-foreground">{p.label}</dt>
                <dd className="text-sm font-medium text-foreground">
                  {p.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mt-10">
        <DisclaimerBanner
          text="Performance figures are based on the project test set and should not be generalized to every camera, skin tone, image condition, or population. Real-world performance may differ."
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-background-secondary/50 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-xl font-bold text-foreground">
        {value}
      </p>
    </div>
  );
}
