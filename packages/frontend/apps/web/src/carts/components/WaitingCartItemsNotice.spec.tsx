import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  useRouter: vitest.fn().mockReturnValue({ push: vitest.fn() }),
}));
vitest.mock(import('../actions/acceptPendingCartItem.ts'), () => ({
  acceptPendingCartItem: vitest.fn(),
}));
vitest.mock(import('../actions/dismissPendingCartItems.ts'), () => ({
  dismissPendingCartItems: vitest.fn(),
}));

import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { acceptPendingCartItem } from '../actions/acceptPendingCartItem.ts';
import { dismissPendingCartItems } from '../actions/dismissPendingCartItems.ts';
import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { WaitingCartItemsNotice } from './WaitingCartItemsNotice.tsx';

function readSentIds(
  action: (formData: FormData) => Promise<unknown>,
): FormDataEntryValue[] | undefined {
  return (action as Mock<typeof action>).mock.calls[0]?.[0].getAll('id');
}

describe(WaitingCartItemsNotice, () => {
  describe('having no items', () => {
    describe('when rendered', () => {
      let renderResult: RenderResult;

      beforeAll(() => {
        renderResult = render(<WaitingCartItemsNotice items={[]} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should show nothing', () => {
        expect(renderResult.container.childElementCount).toBe(0);
      });
    });
  });

  describe.each<[string, PendingCartItem[], string, string, string]>([
    [
      'one item',
      [CartFixtures.anyPendingItem],
      '1 more item you chose is not in your cart yet.',
      'Add it',
      'Do not add it',
    ],
    [
      'two items',
      [CartFixtures.anyPendingItem, CartFixtures.anotherPendingItem],
      '2 more items you chose are not in your cart yet.',
      'Add them',
      'Do not add them',
    ],
  ])(
    'having %s',
    (
      _: string,
      itemsFixture: PendingCartItem[],
      expectedText: string,
      expectedAcceptance: string,
      expectedDismissal: string,
    ) => {
      describe('when both buttons are pressed', () => {
        beforeAll(async () => {
          render(<WaitingCartItemsNotice items={itemsFixture} />);

          await userEvent.click(
            screen.getByRole('button', { name: expectedAcceptance }),
          );
          await userEvent.click(
            screen.getByRole('button', { name: expectedDismissal }),
          );
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should say how many wait', () => {
          expect(screen.getByText(expectedText)).toBeDefined();
        });

        it('should start with the first item to add them', () => {
          expect(readSentIds(acceptPendingCartItem)).toStrictEqual([
            CartFixtures.anyPendingItem.id,
          ]);
        });

        it('should name every item to dismiss them', () => {
          expect(readSentIds(dismissPendingCartItems)).toStrictEqual(
            itemsFixture.map(({ id }: PendingCartItem): string => id),
          );
        });
      });
    },
  );
});
