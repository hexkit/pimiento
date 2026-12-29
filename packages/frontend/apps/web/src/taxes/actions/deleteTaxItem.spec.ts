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
vitest.mock(import('../server/taxItemHttpApi.ts'), () => ({
  deleteTaxItem: vitest.fn(),
}));

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { SessionFixtures } from '../../sessions/fixtures/SessionFixtures.ts';
import { runWithSessionToken } from '../../sessions/server/runWithSessionToken.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { revalidateTaxPages } from '../server/revalidateTaxPages.ts';
import { deleteTaxItem as deleteTaxItemInHttpApi } from '../server/taxItemHttpApi.ts';
import { deleteTaxItem } from './deleteTaxItem.ts';

describe(deleteTaxItem, () => {
  describe('when called, and the HTTP API resolves a failure', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        runWithSessionToken as Mock<typeof runWithSessionToken>
      ).mockImplementationOnce(async (call) =>
        call(SessionFixtures.any.accessToken),
      );
      (
        deleteTaxItemInHttpApi as Mock<typeof deleteTaxItemInHttpApi>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      result = await deleteTaxItem(
        { failureCode: undefined },
        FormDataFixtures.withFields([
          ['storeId', StoreFixtures.any.id],
          ['kind', 'taxZone'],
          ['id', TaxZoneFixtures.any.id],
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
        deleteTaxItemInHttpApi as Mock<typeof deleteTaxItemInHttpApi>
      ).mockResolvedValueOnce({ isSuccess: true, value: undefined });

      result = await deleteTaxItem(
        { failureCode: undefined },
        FormDataFixtures.withFields([
          ['storeId', StoreFixtures.any.id],
          ['kind', 'taxZone'],
          ['id', TaxZoneFixtures.any.id],
        ]),
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call the HTTP API with the session token', () => {
      expect(deleteTaxItemInHttpApi).toHaveBeenCalledExactlyOnceWith(
        SessionFixtures.any.accessToken,
        StoreFixtures.any.id,
        'taxZone',
        TaxZoneFixtures.any.id,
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
