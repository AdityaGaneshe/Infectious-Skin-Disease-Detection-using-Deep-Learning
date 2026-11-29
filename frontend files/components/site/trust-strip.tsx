import { CheckCircle2, Cpu, Target, Layers } from 'lucide-react';
import { TEST_ACCURACY, MACRO_F1, MODEL_NAME, CLASS_NAMES } from '@/lib/constants';

const ITEMS = [
  {
    icon: Layers,
    label: 'Supported classes',
    value: `${CLASS_NAMES.length}`,
    sub: 'Chickenpox · Measles · Monkeypox · Normal',
  },
  {
    icon: Cpu,
    label: 'Selected model',
    value: MODEL_NAME,
    sub: 'Transfer-learned image classifier',
  },
  {
    icon: Target,
    label: 'Test accuracy',
    value: `${TEST_ACCURACY}%`,
    sub: 'Project test set',
  },
  {
    icon: CheckCircle2,
    label: 'Macro-F1',
    value: `${MACRO_F1}%`,
    sub: 'Balanced across classes',
  },
];

export function TrustStrip({ className }: { className?: string }) {
  return (
    <div
      className={
        'grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 ' + (className ?? '')
      }
    >
      {ITEMS.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center gap-2 text-primary">
            <item.icon className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {item.label}
            </span>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {item.value}
          </p>
          <p className="mt-1 text-xs leading-snug text-muted-foreground">
            {item.sub}
          </p>
        </div>
      ))}
    </div>
  );
}
