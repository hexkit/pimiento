import { LoaderCircle } from 'lucide-react';

import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';
import { type ButtonVariant } from '../models/ButtonVariant.ts';

interface SubmitButtonProps {
  children: React.ReactNode;
  isPending: boolean;
  pendingLabel: string;
  variant?: ButtonVariant;
}

export function SubmitButton({
  children,
  isPending,
  pendingLabel,
  variant = 'primary',
}: SubmitButtonProps): React.JSX.Element {
  return (
    <button
      className={`${buildButtonClassName(variant)} w-full`}
      disabled={isPending}
      type="submit"
    >
      {isPending ? (
        <>
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
