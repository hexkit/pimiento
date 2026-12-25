import { beforeAll, describe, expect, it } from 'vitest';

import { ProductFixtures } from '../../../application/fixtures/ProductFixtures.js';
import { type Product } from '../../../domain/models/Product.js';
import { PrismaProductFixtures } from '../fixtures/PrismaProductFixtures.js';
import { type PrismaProduct } from '../models/PrismaProduct.js';
import { ProductFromPrismaProductBuilder } from './ProductFromPrismaProductBuilder.js';

describe(ProductFromPrismaProductBuilder, () => {
  let builder: ProductFromPrismaProductBuilder;

  beforeAll(() => {
    builder = new ProductFromPrismaProductBuilder();
  });

  describe('.build', () => {
    describe.each<[string, PrismaProduct, Product]>([
      ['every field', PrismaProductFixtures.any, ProductFixtures.any],
      [
        'required fields only',
        PrismaProductFixtures.withRequiredFieldsOnly,
        ProductFixtures.withRequiredFieldsOnly,
      ],
    ])(
      'having %s',
      (_: string, productFixture: PrismaProduct, expected: Product) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = builder.build(productFixture);
          });

          it('should return the expected value', () => {
            expect(result).toStrictEqual(expected);
          });
        });
      },
    );
  });
});
