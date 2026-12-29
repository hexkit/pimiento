import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../taxes/server/findTaxClass.ts'), () => ({
  findTaxClass: vitest.fn(),
}));

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { findTaxClass } from '../../taxes/server/findTaxClass.ts';
import { ProductFixtures } from '../fixtures/ProductFixtures.ts';
import { findTaxClassOfProduct } from './findTaxClassOfProduct.ts';

describe(findTaxClassOfProduct, () => {
  describe('having a product without an effective tax class', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        result = await findTaxClassOfProduct(
          SessionFixtures.any.accessToken,
          ProductFixtures.withNoOptionalFields,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call findTaxClass()', () => {
        expect(findTaxClass).not.toHaveBeenCalled();
      });

      it('should return no tax class', () => {
        expect(result).toStrictEqual({ isSuccess: true, value: undefined });
      });
    });
  });

  describe('having a product with an effective tax class', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        (findTaxClass as Mock<typeof findTaxClass>).mockResolvedValueOnce({
          isSuccess: true,
          value: TaxClassFixtures.any,
        });

        result = await findTaxClassOfProduct(
          SessionFixtures.any.accessToken,
          ProductFixtures.any,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call findTaxClass()', () => {
        expect(findTaxClass).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          ProductFixtures.any.storeId,
          TaxClassFixtures.any.id,
        );
      });

      it('should return the tax class', () => {
        expect(result).toStrictEqual({
          isSuccess: true,
          value: TaxClassFixtures.any,
        });
      });
    });
  });
});
