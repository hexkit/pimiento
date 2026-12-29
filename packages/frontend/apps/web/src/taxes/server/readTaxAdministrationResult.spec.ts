import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  notFound: vitest.fn((): never => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  }),
}));
vitest.mock(
  import('../../stores/server/readStoreAdministrationResult.ts'),
  () => ({
    readStoreAdministrationResult: vitest.fn(),
  }),
);

import { notFound } from 'next/navigation';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import {
  type HttpApiFailure,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { readStoreAdministrationResult } from '../../stores/server/readStoreAdministrationResult.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { readTaxAdministrationResult } from './readTaxAdministrationResult.ts';

describe(readTaxAdministrationResult, () => {
  describe.each<[string, HttpApiFailure]>([
    ['a "tax-not-found" failure', { code: 'tax-not-found', isSuccess: false }],
    [
      'a "tax-requirement-not-found" failure',
      { code: 'tax-requirement-not-found', isSuccess: false },
    ],
    [
      'a "tax-zone-not-found" failure',
      { code: 'tax-zone-not-found', isSuccess: false },
    ],
  ])('having %s', (_: string, failureFixture: HttpApiFailure) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          readTaxAdministrationResult(failureFixture);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call notFound()', () => {
        expect(notFound).toHaveBeenCalledExactlyOnceWith();
        expect(result).toStrictEqual(new Error('NEXT_HTTP_ERROR_FALLBACK;404'));
      });

      it('should not call readStoreAdministrationResult()', () => {
        expect(readStoreAdministrationResult).not.toHaveBeenCalled();
      });
    });
  });

  describe.each<[string, HttpApiResult<unknown>]>([
    ['a success', { isSuccess: true, value: TaxZoneFixtures.any }],
    ['another failure', HttpApiResultFixtures.withCodeStoreNotFound],
  ])('having %s', (_: string, resultFixture: HttpApiResult<unknown>) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        (
          readStoreAdministrationResult as Mock<
            typeof readStoreAdministrationResult
          >
        ).mockReturnValueOnce(TaxZoneFixtures.any);

        result = readTaxAdministrationResult(resultFixture);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call notFound()', () => {
        expect(notFound).not.toHaveBeenCalled();
      });

      it('should call readStoreAdministrationResult()', () => {
        expect(readStoreAdministrationResult).toHaveBeenCalledExactlyOnceWith(
          resultFixture,
        );
      });

      it('should return the value', () => {
        expect(result).toStrictEqual(TaxZoneFixtures.any);
      });
    });
  });
});
