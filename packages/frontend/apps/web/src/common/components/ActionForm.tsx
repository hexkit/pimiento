'use client';

import { startTransition } from 'react';

import { useIsHydrated } from './useIsHydrated.ts';

interface ActionFormProps {
  children: React.ReactNode;
  onAction: (formData: FormData) => void;
}

/**
 * Keeps what was typed after its action. It is disabled until the page can run
 * the action, because the browser would send the fields itself and lose them.
 */
export function ActionForm({
  children,
  onAction,
}: ActionFormProps): React.JSX.Element {
  const isHydrated: boolean = useIsHydrated();

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    const formData: FormData = new FormData(event.currentTarget);

    startTransition(() => {
      onAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className="min-w-0 space-y-4" disabled={!isHydrated}>
        {children}
      </fieldset>
    </form>
  );
}
