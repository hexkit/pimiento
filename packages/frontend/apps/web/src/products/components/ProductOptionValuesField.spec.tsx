import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductOptionFixtures } from '../fixtures/ProductOptionFixtures.ts';
import { ProductOptionValuesField } from './ProductOptionValuesField.tsx';

describe(ProductOptionValuesField, () => {
  describe('having values and an id name', () => {
    describe('when called', () => {
      let formData: FormData;

      beforeAll(() => {
        render(
          <form aria-label="Option">
            <ProductOptionValuesField
              idName="valueIds"
              name="values"
              values={ProductOptionFixtures.withIsExclusiveTrue.values}
            />
          </form>,
        );

        formData = new FormData(screen.getByRole<HTMLFormElement>('form'));
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit each value with its id', () => {
        expect([...formData.entries()]).toStrictEqual([
          ['valueIds', 'f5c394b5-d1e8-496a-b415-900112233445'],
          ['values', 'Initials'],
        ]);
      });
    });
  });

  describe('having no values', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(<ProductOptionValuesField name="values" values={[]} />);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for one', () => {
        expect(screen.getByLabelText<HTMLInputElement>('Value 1').value).toBe(
          '',
        );
      });
    });
  });
});
