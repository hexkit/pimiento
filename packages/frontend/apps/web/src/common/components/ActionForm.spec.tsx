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
import { renderToString } from 'react-dom/server';

import { ActionForm } from './ActionForm.tsx';

function buildForm(onAction: (formData: FormData) => void): React.JSX.Element {
  return (
    <ActionForm onAction={onAction}>
      <input aria-label="Name" name="name" />
      <button type="submit">Save</button>
    </ActionForm>
  );
}

function isSaveButtonDisabled(): boolean {
  return screen.getByRole('button', { name: 'Save' }).matches(':disabled');
}

describe(ActionForm, () => {
  describe('when the HTML of the server is shown, and then hydrated', () => {
    let isDisabledAfterHydration: boolean;
    let isDisabledBeforeHydration: boolean;

    beforeAll(() => {
      const container: HTMLElement = document.createElement('div');

      container.innerHTML = renderToString(buildForm(vitest.fn()));
      document.body.append(container);
      isDisabledBeforeHydration = isSaveButtonDisabled();

      render(buildForm(vitest.fn()), { container, hydrate: true });
      isDisabledAfterHydration = isSaveButtonDisabled();
    });

    afterAll(() => {
      cleanup();
    });

    it('should not let the browser send the fields itself', () => {
      expect(isDisabledBeforeHydration).toBe(true);
    });

    it('should be enabled afterwards', () => {
      expect(isDisabledAfterHydration).toBe(false);
    });
  });

  describe('when submitted', () => {
    let onActionMock: Mock<(formData: FormData) => void>;

    beforeAll(async () => {
      onActionMock = vitest.fn();

      render(buildForm(onActionMock));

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
