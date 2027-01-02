import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { FormButton } from './FormButton.tsx';

describe(FormButton, () => {
  describe('when clicked twice, and the action has not answered', () => {
    let actionMock: Mock<() => Promise<void>>;

    beforeAll(async () => {
      actionMock = vitest.fn(async () => new Promise<void>(() => {}));

      render(
        <form action={actionMock}>
          <FormButton variant="primary">Add it</FormButton>
        </form>,
      );

      await userEvent.dblClick(screen.getByRole('button', { name: 'Add it' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should send the form once', () => {
      expect(actionMock).toHaveBeenCalledTimes(1);
    });

    it('should be disabled', () => {
      expect(
        screen.getByRole<HTMLButtonElement>('button', { name: 'Add it' })
          .disabled,
      ).toBe(true);
    });
  });
});
