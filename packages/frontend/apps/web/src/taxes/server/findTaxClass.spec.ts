import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./taxClassHttpApi.ts'), () => ({
  searchTaxClasses: vitest.fn(),
}));

import { type TaxClassPage } from '@pimiento/backend-http';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { findTaxClass } from './findTaxClass.ts';
import { searchTaxClasses } from './taxClassHttpApi.ts';

describe(findTaxClass, () => {
  describe.each<[string, HttpApiResult<TaxClassPage>, unknown]>([
    [
      'the tax class',
      { isSuccess: true, value: TaxClassFixtures.anyPage },
      { isSuccess: true, value: TaxClassFixtures.any },
    ],
    [
      'no tax class',
      { isSuccess: true, value: { ...TaxClassFixtures.anyPage, items: [] } },
      { isSuccess: true, value: undefined },
    ],
    [
      'a failure',
      HttpApiResultFixtures.anyFailure,
      HttpApiResultFixtures.anyFailure,
    ],
  ])(
    'when called, and searchTaxClasses() resolves %s',
    (
      _: string,
      pageResultFixture: HttpApiResult<TaxClassPage>,
      expected: unknown,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          searchTaxClasses as Mock<typeof searchTaxClasses>
        ).mockResolvedValueOnce(pageResultFixture);

        result = await findTaxClass(
          SessionFixtures.any.accessToken,
          TaxClassFixtures.any.storeId,
          TaxClassFixtures.any.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call searchTaxClasses() with the id', () => {
        expect(searchTaxClasses).toHaveBeenCalledExactlyOnceWith(
          SessionFixtures.any.accessToken,
          TaxClassFixtures.any.storeId,
          { ids: [TaxClassFixtures.any.id], page: 1, pageSize: 1 },
        );
      });

      it('should return the result', () => {
        expect(result).toStrictEqual(expected);
      });
    },
  );
});
