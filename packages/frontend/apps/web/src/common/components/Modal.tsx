'use client';

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';

interface ModalProps {
  /** Its `close` gives the focus back to what opened the dialog. */
  children: (close: () => void) => React.ReactNode;
  heading: string;
  onClose: () => void;
}

/** Lives outside its parent, so its fields are not part of a form around it. */
export function Modal({
  children,
  heading,
  onClose,
}: ModalProps): React.JSX.Element {
  const dialogRef: React.RefObject<HTMLDialogElement | null> =
    useRef<HTMLDialogElement>(null);
  const headingId: string = useId();

  function close(): void {
    dialogRef.current?.close();
  }

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return createPortal(
    <dialog
      aria-labelledby={headingId}
      className="m-auto max-h-[85dvh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl bg-white p-6 text-ink shadow-xl backdrop:bg-ink/50"
      onClose={onClose}
      ref={dialogRef}
    >
      <h2 className="font-display text-xl font-bold" id={headingId}>
        {heading}
      </h2>
      {children(close)}
      <div className="flex justify-end">
        <button
          className={buildButtonClassName('secondary')}
          onClick={close}
          type="button"
        >
          Done
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
