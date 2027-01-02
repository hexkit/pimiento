'use client';

import { useFormStatus } from 'react-dom';

import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';
import { type ButtonVariant } from '../models/ButtonVariant.ts';

interface FormButtonProps {
  children: React.ReactNode;
  variant: ButtonVariant;
}

/** Sends the form around it, once. */
export function FormButton({
  children,
  variant,
}: FormButtonProps): React.JSX.Element {
  const { pending: isPending } = useFormStatus();

  return (
    <button
      className={buildButtonClassName(variant)}
      disabled={isPending}
      type="submit"
    >
      {children}
    </button>
  );
}
