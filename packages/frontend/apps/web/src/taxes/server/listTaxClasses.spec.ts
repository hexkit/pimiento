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

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { listTaxClasses } from './listTaxClasses.ts';
import { searchTaxClasses } from './taxClassHttpApi.ts';

describe(listTaxClasses, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (searchTaxClasses as Mock<typeof searchTaxClasses>).mockResolvedValueOnce(
        {
          isSuccess: true,
          value: TaxClassFixtures.anyPage,
        },
      );

      result = await listTaxClasses(
        SessionFixtures.any.accessToken,
        TaxClassFixtures.any.storeId,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchTaxClasses() with the largest page', () => {
      expect(searchTaxClasses).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        TaxClassFixtures.any.storeId,
        { page: 1, pageSize: 50 },
      );
    });

    it('should return the tax classes', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [TaxClassFixtures.any],
      });
    });
  });
});
