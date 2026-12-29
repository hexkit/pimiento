import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../sessions/server/runWithSessionToken.ts'), () => ({
  runWithSessionToken: vitest.fn(),
}));
vitest.mock(import('../server/revalidateTaxPages.ts'), () => ({
  revalidateTaxPages: vitest.fn(),
}));
vitest.mock(import('../server/taxRuleHttpApi.ts'), () => ({
  deleteTaxRule: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { revalidateTaxPages } from '../server/revalidateTaxPages.ts';
import { deleteTaxRule as deleteTaxRuleInHttpApi } from '../server/taxRuleHttpApi.ts';
import { deleteTaxRule } from './deleteTaxRule.ts';

describe(deleteTaxRule, () => {
  describe('when called, and the HTTP API resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        deleteTaxRuleInHttpApi as Mock<typeof deleteTaxRuleInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteTaxRule(
        { failureCode: undefined },
        FormDataFixtures.withFields([
          ['storeId', StoreFixtures.any.id],
          ['taxId', TaxFixtures.any.id],
          ['taxRuleId', TaxRuleFixtures.any.id],
        ]),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should not call revalidateTaxPages()', () => {
      expect(revalidateTaxPages).not.toHaveBeenCalled();
    });

    it('should return the failure', () => {
      expect(result).toStrictEqual({
        failureCode: HttpApiResultFixtures.anyFailure.code,
      });
    });
  });

  describe('when called, and the HTTP API resolves a success', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        deleteTaxRuleInHttpApi as Mock<typeof deleteTaxRuleInHttpApi>
      ).mockResolvedValueOnce({ isSuccess: true, value: undefined });

      result = await deleteTaxRule(
        { failureCode: undefined },
        FormDataFixtures.withFields([
          ['storeId', StoreFixtures.any.id],
          ['taxId', TaxFixtures.any.id],
          ['taxRuleId', TaxRuleFixtures.any.id],
        ]),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token', () => {
      expect(deleteTaxRuleInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        TaxFixtures.any.id,
        TaxRuleFixtures.any.id,
      );
    });

    it('should call revalidateTaxPages()', () => {
      expect(revalidateTaxPages).toHaveBeenCalledExactlyOnceWith();
    });

    it('should return no failure', () => {
      expect(result).toStrictEqual({ failureCode: undefined });
    });
  });
});
