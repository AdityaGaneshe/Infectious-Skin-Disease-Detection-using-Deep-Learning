import { PageHeader } from '@/components/site/page-header';
import { DISCLAIMER_LONG } from '@/lib/constants';

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Disclaimer" title="Important medical disclaimer" />
      <div className="mt-8 rounded-xl border border-warning/30 bg-warning-soft p-5 text-sm leading-relaxed text-foreground">
        {DISCLAIMER_LONG}
      </div>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Model scores are uncalibrated outputs from a research classifier and
          do not represent medical probabilities. A high score for a category
          means the image is visually similar to that category according to the
          model — it does not confirm a condition is present.
        </p>
        <p>
          This tool does not provide treatment recommendations, prescriptions,
          emergency severity levels, or any clinical decision support.
        </p>
        <p>
          If you have a skin concern, consult a qualified healthcare
          professional. In an emergency, contact your local emergency services.
        </p>
      </div>
    </div>
  );
}
