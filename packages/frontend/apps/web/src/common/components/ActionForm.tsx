'use client';

import { startTransition } from 'react';

interface ActionFormProps {
  children: React.ReactNode;
  onAction: (formData: FormData) => void;
}

export function ActionForm({
  children,
  onAction,
}: ActionFormProps): React.JSX.Element {
  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();

    const formData: FormData = new FormData(event.currentTarget);

    startTransition(() => {
      onAction(formData);
    });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {children}
    </form>
  );
}
