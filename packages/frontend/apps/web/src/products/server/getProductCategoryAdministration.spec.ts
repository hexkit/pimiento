import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../taxes/server/listTaxClasses.ts'), () => ({
  listTaxClasses: vitest.fn(),
}));
vitest.mock(import('./listProductCategories.ts'), () => ({
  listProductCategories: vitest.fn(),
}));

import { type TaxClass } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { listTaxClasses } from '../../taxes/server/listTaxClasses.ts';
import { ProductCategoryFixtures } from '../fixtures/ProductCategoryFixtures.ts';
import { getProductCategoryAdministration } from './getProductCategoryAdministration.ts';
import { listProductCategories } from './listProductCategories.ts';

describe(getProductCategoryAdministration, () => {
  describe.each<[string, HttpApiResult<TaxClass[]>, unknown]>([
    [
      'the tax classes',
      { isSuccess: true, value: [TaxClassFixtures.any] },
      {
        isSuccess: true,
        value: {
          categories: [ProductCategoryFixtures.any],
          taxClasses: [TaxClassFixtures.any],
        },
      },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and listTaxClasses() resolves %s',
    (
      _: string,
      taxClassesResultFixture: HttpApiResult<TaxClass[]>,
      expected: unknown,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          listProductCategories as Mock<typeof listProductCategories>
        ).mockResolvedValueOnce({
          isSuccess: true,
          value: [ProductCategoryFixtures.any],
        });
        (listTaxClasses as Mock<typeof listTaxClasses>).mockResolvedValueOnce(
          taxClassesResultFixture,
        );

        result = await getProductCategoryAdministration(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should read the categories and the tax classes of the store', () => {
        expect(listProductCategories).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
        expect(listTaxClasses).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          StoreFixtures.any.id,
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
