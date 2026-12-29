import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./taxRuleHttpApi.ts'), () => ({
  searchTaxRules: vitest.fn(),
}));

import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { listTaxRules } from './listTaxRules.ts';
import { searchTaxRules } from './taxRuleHttpApi.ts';

describe(listTaxRules, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(async () => {
      (searchTaxRules as Mock).mockResolvedValueOnce({
        isSuccess: true,
        value: TaxRuleFixtures.anyPage,
      });

      result = await listTaxRules(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call searchTaxRules() with the largest page', () => {
      expect(searchTaxRules).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
        { page: 1, pageSize: 50 },
      );
    });

    it('should return the items', () => {
      expect(result).toStrictEqual({
        isSuccess: true,
        value: [TaxRuleFixtures.any],
      });
    });
  });
});
