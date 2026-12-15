import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { SubmitButton } from './SubmitButton.tsx';

describe(SubmitButton, () => {
  describe('having isPending false', () => {
    describe('when called', () => {
      let button: HTMLButtonElement;

      beforeAll(() => {
        render(
          <SubmitButton isPending={false} pendingLabel="Saving…">
            Save
          </SubmitButton>,
        );

        button = screen.getByRole('button');
      });

      afterAll(() => {
        cleanup();
      });

      it('should render an enabled submit button with the children', () => {
        expect(button.type).toBe('submit');
        expect(button.disabled).toBe(false);
        expect(button.textContent).toBe('Save');
      });
    });
  });

  describe('having isPending true', () => {
    describe('when called', () => {
      let button: HTMLButtonElement;

      beforeAll(() => {
        render(
          <SubmitButton isPending pendingLabel="Saving…" variant="secondary">
            Save
          </SubmitButton>,
        );

        button = screen.getByRole('button');
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a disabled button with the pending label', () => {
        expect(button.disabled).toBe(true);
        expect(button.textContent).toBe('Saving…');
        expect(button.className).toContain('bg-white');
      });
    });
  });
});
