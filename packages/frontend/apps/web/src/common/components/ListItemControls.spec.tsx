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

import { ListItemControls } from './ListItemControls.tsx';

const ITEMS_FIXTURE: readonly string[] = ['a', 'b', 'c'];

describe(ListItemControls, () => {
  describe.each<[string, string[]]>([
    ['Move item 2 up', ['b', 'a', 'c']],
    ['Move item 2 down', ['a', 'c', 'b']],
    ['Remove item 2', ['a', 'c']],
  ])('when "%s" is clicked', (buttonName: string, expected: string[]) => {
    let onChangeMock: Mock<(items: string[]) => void>;

    beforeAll(async () => {
      onChangeMock = vitest.fn();

      render(
        <ListItemControls
          index={1}
          isRemovable
          itemName="item 2"
          items={ITEMS_FIXTURE}
          onChange={onChangeMock}
        />,
      );

      await userEvent.click(screen.getByRole('button', { name: buttonName }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should call onChange() with the new items', () => {
      expect(onChangeMock).toHaveBeenCalledExactlyOnceWith(expected);
    });
  });

  describe('having the only item, not removable', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <ListItemControls
            index={0}
            isRemovable={false}
            itemName="item 1"
            items={['a']}
            onChange={vitest.fn()}
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should disable every button', () => {
        expect(
          screen
            .getAllByRole<HTMLButtonElement>('button')
            .map((button: HTMLButtonElement): boolean => button.disabled),
        ).toStrictEqual([true, true, true]);
      });
    });
  });
});
