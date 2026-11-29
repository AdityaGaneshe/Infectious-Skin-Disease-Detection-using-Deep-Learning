import Link from 'next/link';
import Image from 'next/image';
import {
  Activity,
  ArrowRight,
  Upload,
  BrainCircuit,
  ClipboardCheck,
  ShieldCheck,
  BookOpen,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TrustStrip } from '@/components/site/trust-strip';
import { ClassCard } from '@/components/site/class-card';
import { DisclaimerBanner } from '@/components/site/disclaimer-banner';
import { CLASS_NAMES } from '@/lib/constants';

const STEPS = [
  {
    icon: Upload,
    title: 'Upload a clear image',
    body: 'Choose a well-lit, focused photo of the area of interest. JPG or PNG up to 10 MB.',
  },
  {
    icon: BrainCircuit,
    title: 'The model analyzes visual patterns',
    body: 'A DenseNet121 classifier trained on the project dataset produces a score for each supported class.',
  },
  {
    icon: ClipboardCheck,
    title: 'Review the screening result',
    body: 'See which class the image is most consistent with, plus a clear reminder that this is not a diagnosis.',
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-secondary/60 to-background">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary-soft/50 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Preliminary research screening
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-5xl">
              A clearer first look at infectious skin patterns
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">
              SkinScreen AI uses a DenseNet121 image classifier to provide an
              AI-assisted preliminary screening of skin images across four
              categories. It is a research tool to support early awareness — not
              a medical diagnosis.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="gap-2">
                <Link href="/analyze">
                  <Activity className="h-5 w-5" />
                  Analyze an image
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2">
                <Link href="/research">
                  <BookOpen className="h-5 w-5" />
                  Explore the research
                </Link>
              </Button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              For research use only. Not a substitute for professional medical advice.
            </p>
          </div>

          <div className="relative animate-scale-in">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card shadow-xl">
              <Image
                src="/assets/skin-normal.svg"
                alt="Illustrative example of even, healthy skin texture"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 80vw, 40vw"
                priority
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 to-transparent p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-white/70">
                  Illustrative example
                </p>
                <p className="text-sm font-semibold text-white">
                  Normal skin pattern — even tone, no clustered eruption
                </p>
              </div>
            </div>
            <div className="absolute -left-4 top-10 hidden rounded-xl border border-border bg-card p-3 shadow-lg sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                Model
              </p>
              <p className="text-sm font-bold text-foreground">DenseNet121</p>
            </div>
            <div className="absolute -right-2 bottom-12 hidden rounded-xl border border-border bg-card p-3 shadow-lg sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                Test accuracy
              </p>
              <p className="text-sm font-bold text-foreground">92.7%</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <TrustStrip />
      </section>

      {/* Supported classes */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Four supported categories
          </h2>
          <p className="mt-3 text-muted-foreground">
            The classifier distinguishes these patterns from the project dataset.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CLASS_NAMES.map((name) => (
            <ClassCard key={name} name={name} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border/60 bg-background-secondary">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              How it works
            </h2>
            <p className="mt-3 text-muted-foreground">
              A simple three-step flow designed around clarity and caution.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="relative rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <span className="absolute -top-3 left-6 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-sm">
                  {i + 1}
                </span>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link href="/analyze">
                Start screening
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <DisclaimerBanner variant="strong" />
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
          <Link
            href="/learn"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            Learn about the conditions <ChevronRight className="h-4 w-4" />
          </Link>
          <Link
            href="/research"
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            See model performance <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
