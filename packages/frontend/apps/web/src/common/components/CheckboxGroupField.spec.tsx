import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CheckboxGroupField } from './CheckboxGroupField.tsx';

describe(CheckboxGroupField, () => {
  describe('having choices', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <CheckboxGroupField
            choices={[
              { label: 'Red', value: 'red' },
              { label: 'Blue', value: 'blue' },
            ]}
            defaultValues={['blue']}
            emptyText="No colors."
            label="Colors"
            name="colors"
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render a labelled group with the default values checked', () => {
        expect(screen.getByRole('group', { name: 'Colors' })).toBeDefined();
        expect(
          screen
            .getAllByRole<HTMLInputElement>('checkbox')
            .map((checkbox: HTMLInputElement): [string, boolean] => [
              checkbox.value,
              checkbox.checked,
            ]),
        ).toStrictEqual([
          ['red', false],
          ['blue', true],
        ]);
      });
    });
  });

  describe('having no choices', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <CheckboxGroupField
            choices={[]}
            defaultValues={[]}
            emptyText="No colors."
            label="Colors"
            name="colors"
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the empty text', () => {
        expect(screen.getByText('No colors.')).toBeDefined();
      });
    });
  });
});
