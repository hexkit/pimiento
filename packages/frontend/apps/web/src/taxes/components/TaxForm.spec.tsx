import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { TaxForm } from './TaxForm.tsx';

describe(TaxForm, () => {
  describe('when submitted, and the action resolves an invalid request', () => {
    beforeAll(async () => {
      render(
        <TaxForm
          action={vitest.fn().mockResolvedValueOnce({
            failureCode: 'invalid-request',
            savedCount: 0,
            savedName: undefined,
          })}
          hiddenFields={{}}
          invalidRequestMessage="Use a name."
          isCreation
          renderFields={(): React.JSX.Element => <input aria-label="Name" />}
          submitLabel="Create"
        />,
      );

      await userEvent.click(screen.getByRole('button', { name: 'Create' }));
      await screen.findByRole('alert');
    });

    afterAll(() => {
      cleanup();
    });

    it('should render the message of the form', () => {
      expect(screen.getByRole('alert').textContent).toBe('Use a name.');
    });
  });
});
