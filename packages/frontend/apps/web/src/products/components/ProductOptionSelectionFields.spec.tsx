import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductOptionSelectionFields } from './ProductOptionSelectionFields.tsx';

const ADD_EXCLUSIVE_NAME: string = 'Add an option only for this product';
const ADD_SHARED_NAME: string = 'Add shared option';

function renderFields(): void {
  render(
    <form aria-label="Options">
      <ProductOptionSelectionFields
        productOptions={[ProductOptionFixtures.any]}
        selections={ProductFixtures.any.options}
        sharedOptions={[
          ProductOptionFixtures.any,
          ProductOptionFixtures.withTitleSize,
        ]}
      />
    </form>,
  );
}

function readFields(): [string, FormDataEntryValue][] {
  return [...new FormData(screen.getByRole<HTMLFormElement>('form')).entries()];
}

describe(ProductOptionSelectionFields, () => {
  describe('having an option', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderFields();
      });

      afterAll(() => {
        cleanup();
      });

      it('should check only the values the product offers', () => {
        expect(
          screen
            .getAllByRole<HTMLInputElement>('checkbox')
            .map((checkbox: HTMLInputElement): boolean => checkbox.checked),
        ).toStrictEqual([true, false]);
      });

      it('should offer only the shared options the product does not use', () => {
        expect(
          screen
            .getAllByRole('option')
            .map((option: HTMLElement): string | null => option.textContent),
        ).toStrictEqual(['Size']);
      });
    });

    describe('when a shared option is added and moved first', () => {
      beforeAll(async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: ADD_SHARED_NAME }),
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Move Size up' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit it first, with all its values', () => {
        expect(readFields()).toStrictEqual([
          ['optionKeys', '1'],
          ['options.1.optionId', ProductOptionFixtures.withTitleSize.id],
          ['options.1.valueIds', '17e5b6d7-f30a-4b8c-9637-122334455667'],
          ['options.1.valueIds', '28f6c7e8-041b-4c9d-a748-233445566778'],
          ['optionKeys', '0'],
          ['options.0.optionId', ProductOptionFixtures.any.id],
          ['options.0.valueIds', 'c2906182-aeb5-4637-81e2-6d7e8f900112'],
        ]);
      });

      it('should have no other shared option to offer', () => {
        expect(
          screen.queryByRole('button', { name: ADD_SHARED_NAME }),
        ).toBeNull();
      });
    });

    describe('when an option only for the product is added', () => {
      beforeAll(async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: 'Remove Color' }),
        );
        await userEvent.click(
          screen.getByRole('button', { name: ADD_EXCLUSIVE_NAME }),
        );
        await userEvent.type(
          screen.getByLabelText('Option title'),
          'Engraving',
        );
        await userEvent.type(screen.getByLabelText('Value 1'), 'Initials');
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit its title and values', () => {
        expect(readFields()).toStrictEqual([
          ['optionKeys', '1'],
          ['options.1.title', 'Engraving'],
          ['options.1.values', 'Initials'],
        ]);
      });

      it('should mark it as only for this product', () => {
        expect(screen.getByText('Only this product')).toBeDefined();
      });
    });

    describe('when the option is removed', () => {
      beforeAll(async () => {
        renderFields();

        await userEvent.click(
          screen.getByRole('button', { name: 'Remove Color' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit no option', () => {
        expect(readFields()).toStrictEqual([]);
        expect(screen.getByText('This product has no options.')).toBeDefined();
      });
    });
  });
});
