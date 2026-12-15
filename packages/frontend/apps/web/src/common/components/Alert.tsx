import { CircleAlert, CircleCheck, Info, type LucideIcon } from 'lucide-react';

import { type AlertTone } from '../models/AlertTone.ts';

interface AlertProps {
  children: React.ReactNode;
  tone: AlertTone;
}

const TONE_CLASS_NAMES: Readonly<Record<AlertTone, string>> = {
  error: 'border-pepper-200 bg-pepper-50 text-pepper-900',
  info: 'border-purple-200 bg-purple-50 text-purple-900',
  success: 'border-lime-200 bg-lime-50 text-lime-900',
};

const TONE_ICONS: Readonly<Record<AlertTone, LucideIcon>> = {
  error: CircleAlert,
  info: Info,
  success: CircleCheck,
};

export function Alert({ children, tone }: AlertProps): React.JSX.Element {
  const Icon: LucideIcon = TONE_ICONS[tone];

  return (
    <div
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${TONE_CLASS_NAMES[tone]}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-2">{children}</div>
    </div>
  );
}
