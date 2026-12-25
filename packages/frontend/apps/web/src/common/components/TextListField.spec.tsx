import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { type ListFieldItem } from '../models/ListFieldItem.ts';
import { TextListField } from './TextListField.tsx';

const ITEMS_FIXTURE: readonly ListFieldItem[] = [
  { id: 'red-id', text: 'Red' },
  { id: 'blue-id', text: 'Blue' },
];

function renderField(
  items: readonly ListFieldItem[],
  minimumCount: number,
): void {
  render(
    <form aria-label="Option">
      <TextListField
        addLabel="Add a value"
        hint="In order."
        idName="valueIds"
        itemLabel="Value"
        items={items}
        label="Values"
        maximumCount={3}
        maxLength={128}
        minimumCount={minimumCount}
        name="values"
        type="text"
      />
    </form>,
  );
}

function readSubmittedItems(): [FormDataEntryValue[], FormDataEntryValue[]] {
  const formData: FormData = new FormData(
    screen.getByRole<HTMLFormElement>('form'),
  );

  return [formData.getAll('valueIds'), formData.getAll('values')];
}

describe(TextListField, () => {
  describe('having no items and a minimum count', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField([], 1);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for an item that cannot be removed', () => {
        expect(screen.getByLabelText<HTMLInputElement>('Value 1').value).toBe(
          '',
        );
        expect(
          screen.getByRole<HTMLButtonElement>('button', {
            name: 'Remove Value 1',
          }).disabled,
        ).toBe(true);
      });
    });
  });

  describe('having no items and no minimum count', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField([], 0);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for no item', () => {
        expect(screen.queryByRole('textbox')).toBeNull();
      });
    });
  });

  describe('having items', () => {
    describe('when an item is added, up to the maximum', () => {
      beforeAll(async () => {
        renderField(ITEMS_FIXTURE, 1);

        await userEvent.click(
          screen.getByRole('button', { name: 'Add a value' }),
        );
        await userEvent.type(screen.getByLabelText('Value 3'), 'Green');
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the new item without an id', () => {
        expect(readSubmittedItems()).toStrictEqual([
          ['red-id', 'blue-id', ''],
          ['Red', 'Blue', 'Green'],
        ]);
      });

      it('should not offer to add another one', () => {
        expect(
          screen.queryByRole('button', { name: 'Add a value' }),
        ).toBeNull();
      });
    });

    describe('when an item is typed and moved', () => {
      beforeAll(async () => {
        renderField(ITEMS_FIXTURE, 1);

        await userEvent.type(screen.getByLabelText('Value 2'), ' sky');
        await userEvent.click(
          screen.getByRole('button', { name: 'Move Value 2 up' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the items in their new order, with their text', () => {
        expect(readSubmittedItems()).toStrictEqual([
          ['blue-id', 'red-id'],
          ['Blue sky', 'Red'],
        ]);
      });
    });

    describe('when an item is removed', () => {
      beforeAll(async () => {
        renderField(ITEMS_FIXTURE, 1);

        await userEvent.click(
          screen.getByRole('button', { name: 'Remove Value 1' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the other item', () => {
        expect(readSubmittedItems()).toStrictEqual([['blue-id'], ['Blue']]);
      });
    });
  });
});
