import { PageHeader } from '@/components/site/page-header';
import { DISCLAIMER_LONG } from '@/lib/constants';

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Privacy" title="How your data is handled" />
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          SkinScreen AI is a research demo. In this prototype, uploaded images
          and screening results are processed entirely in your browser and are
          not sent to any server.
        </p>
        <p>
          Scan history is stored in your browser&apos;s local storage so you can
          review previous screenings. Clearing your browser data will remove
          this history. No account, authentication, or remote storage is used.
        </p>
        <p>
          When a real inference backend is connected in the future, this page
          will be updated to describe exactly what is transmitted, how it is
          stored, and how long it is retained.
        </p>
        <p>
          Do not upload images that identify another person without their
          consent.
        </p>
      </div>
    </div>
  );
}
