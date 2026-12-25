import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { type ProductAttributes } from '../models/ProductAttributes.ts';
import { ProductAttributeFields } from './ProductAttributeFields.tsx';

describe(ProductAttributeFields, () => {
  describe.each<[string, ProductAttributes | undefined, string, string]>([
    ['attributes', ProductFixtures.any, '0.4', 'Wool'],
    ['no attributes', undefined, '', ''],
  ])(
    'having %s',
    (
      _: string,
      attributesFixture: ProductAttributes | undefined,
      expectedWeight: string,
      expectedMaterial: string,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          render(<ProductAttributeFields attributes={attributesFixture} />);
        });

        afterAll(() => {
          cleanup();
        });

        it('should render optional fields with their values', () => {
          const weightInput: HTMLInputElement =
            screen.getByLabelText<HTMLInputElement>('Weight');

          expect(weightInput.value).toBe(expectedWeight);
          expect(weightInput.required).toBe(false);
          expect(
            screen.getByLabelText<HTMLInputElement>('Material').value,
          ).toBe(expectedMaterial);
        });
      });
    },
  );
});
