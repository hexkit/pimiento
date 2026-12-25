import { beforeAll, describe, expect, it } from 'vitest';

import { type SetProductOptionCommand } from '../../../application/models/SetProductOptionCommand.js';
import { type ProductOptionRows } from '../models/ProductOptionRows.js';
import { ProductOptionRowsFromSetProductOptionCommandsBuilder } from './ProductOptionRowsFromSetProductOptionCommandsBuilder.js';

describe(ProductOptionRowsFromSetProductOptionCommandsBuilder, () => {
  let builder: ProductOptionRowsFromSetProductOptionCommandsBuilder;

  beforeAll(() => {
    builder = new ProductOptionRowsFromSetProductOptionCommandsBuilder();
  });

  describe('.build', () => {
    describe.each<
      [
        string,
        { productId: string; storeId: string },
        SetProductOptionCommand[],
        ProductOptionRows,
      ]
    >([
      [
        'no options',
        { productId: 'product', storeId: 'store' },
        [],
        {
          exclusiveOptions: [],
          exclusiveOptionValues: [],
          productOptions: [],
          productOptionValues: [],
        },
      ],
      [
        'an existing and an exclusive option',
        { productId: 'product', storeId: 'store' },
        [
          { kind: 'existing', optionId: 'size', valueIds: ['s', 'm'] },
          {
            id: 'engraving',
            kind: 'exclusive',
            title: 'Engraving',
            values: [{ id: 'initials', value: 'Initials' }],
          },
        ],
        {
          exclusiveOptions: [
            {
              id: 'engraving',
              is_exclusive: true,
              store_id: 'store',
              title: 'Engraving',
            },
          ],
          exclusiveOptionValues: [
            {
              id: 'initials',
              option_id: 'engraving',
              rank: 0,
              value: 'Initials',
            },
          ],
          productOptions: [
            { option_id: 'size', product_id: 'product', rank: 0 },
            { option_id: 'engraving', product_id: 'product', rank: 1 },
          ],
          productOptionValues: [
            { option_id: 'size', option_value_id: 's', product_id: 'product' },
            { option_id: 'size', option_value_id: 'm', product_id: 'product' },
            {
              option_id: 'engraving',
              option_value_id: 'initials',
              product_id: 'product',
            },
          ],
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        ownerFixture: { productId: string; storeId: string },
        optionsFixture: SetProductOptionCommand[],
        expected: ProductOptionRows,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(ownerFixture, optionsFixture);
          });

          it('should return the expected value', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
