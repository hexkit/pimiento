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

import { ActionForm } from './ActionForm.tsx';

describe(ActionForm, () => {
  describe('when submitted', () => {
    let onActionMock: Mock<(formData: FormData) => void>;

    beforeAll(async () => {
      onActionMock = vitest.fn();

      render(
        <ActionForm onAction={onActionMock}>
          <input aria-label="Name" name="name" />
          <button type="submit">Save</button>
        </ActionForm>,
      );

      await userEvent.type(screen.getByLabelText('Name'), 'Express');
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should call onAction() with the fields', () => {
      expect(onActionMock).toHaveBeenCalledTimes(1);
      expect(onActionMock.mock.calls[0]?.[0].get('name')).toBe('Express');
    });

    it('should keep what was typed', () => {
      expect(screen.getByLabelText<HTMLInputElement>('Name').value).toBe(
        'Express',
      );
    });
  });
});
