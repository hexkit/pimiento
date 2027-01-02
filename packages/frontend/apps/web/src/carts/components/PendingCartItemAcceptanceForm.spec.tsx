import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({ useRouter: vitest.fn() }));
vitest.mock(import('../actions/acceptPendingCartItem.ts'), () => ({
  acceptPendingCartItem: vitest.fn(),
}));

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import { renderToString } from 'react-dom/server';

import { acceptPendingCartItem } from '../actions/acceptPendingCartItem.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { PendingCartItemAcceptanceForm } from './PendingCartItemAcceptanceForm.tsx';

function buildForm(): React.JSX.Element {
  return (
    <PendingCartItemAcceptanceForm
      agreement="country"
      pendingCartItemId={CartFixtures.anyPendingItem.id}
    >
      <button type="submit">Add it</button>
    </PendingCartItemAcceptanceForm>
  );
}

function isButtonDisabled(): boolean {
  return screen.getByRole('button', { name: 'Add it' }).matches(':disabled');
}

function readSentFields(): unknown {
  return Object.fromEntries(
    (acceptPendingCartItem as Mock<typeof acceptPendingCartItem>).mock
      .calls[0]?.[0] ?? [],
  );
}

describe(PendingCartItemAcceptanceForm, () => {
  describe('when the HTML of the server is shown, and then hydrated', () => {
    let isDisabledAfterHydration: boolean;
    let isDisabledBeforeHydration: boolean;

    beforeAll(() => {
      const container: HTMLElement = document.createElement('div');

      container.innerHTML = renderToString(buildForm());
      document.body.append(container);
      isDisabledBeforeHydration = isButtonDisabled();

      render(buildForm(), { container, hydrate: true });
      isDisabledAfterHydration = isButtonDisabled();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should not take an early press, which React would run later', () => {
      expect(isDisabledBeforeHydration).toBe(true);
    });

    it('should be enabled afterwards', () => {
      expect(isDisabledAfterHydration).toBe(false);
    });
  });

  describe('when submitted, and acceptPendingCartItem() resolves a page', () => {
    let pushMock: Mock<(path: string) => void>;

    beforeAll(async () => {
      pushMock = vitest.fn();
      (useRouter as Mock).mockReturnValue({ push: pushMock });
      (
        acceptPendingCartItem as Mock<typeof acceptPendingCartItem>
      ).mockResolvedValueOnce('/cart');

      render(buildForm());

      await userEvent.click(screen.getByRole('button', { name: 'Add it' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should send the item with the agreement', () => {
      expect(readSentFields()).toStrictEqual({
        agreement: 'country',
        id: CartFixtures.anyPendingItem.id,
      });
    });

    it('should open the page', () => {
      expect(pushMock).toHaveBeenCalledExactlyOnceWith('/cart');
    });
  });
});
