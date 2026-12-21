import { afterAll, beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  notFound: vitest.fn((): never => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  }),
}));

import { notFound } from 'next/navigation';

import { HttpApiResultFixtures } from '../../http/fixtures/HttpApiResultFixtures.ts';
import { type HttpApiFailure } from '../../http/models/HttpApiResult.ts';
import { StoreFixtures } from '../fixtures/StoreFixtures.ts';
import { StoreAdministrationUnavailableError } from '../models/StoreAdministrationUnavailableError.ts';
import { readStoreAdministrationResult } from './readStoreAdministrationResult.ts';

describe(readStoreAdministrationResult, () => {
  describe('having a success', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readStoreAdministrationResult({
          isSuccess: true,
          value: StoreFixtures.any,
        });
      });

      it('should return the value', () => {
        expect(result).toStrictEqual(StoreFixtures.any);
      });
    });
  });

  describe.each<[string, HttpApiFailure]>([
    ['a "forbidden" failure', HttpApiResultFixtures.withCodeForbidden],
    [
      'a "store-not-found" failure',
      HttpApiResultFixtures.withCodeStoreNotFound,
    ],
  ])('having %s', (_: string, failureFixture: HttpApiFailure) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          readStoreAdministrationResult(failureFixture);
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
    });
  });

  describe('having another failure', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        try {
          readStoreAdministrationResult(HttpApiResultFixtures.anyFailure);
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call notFound()', () => {
        expect(notFound).not.toHaveBeenCalled();
      });

      it('should throw a StoreAdministrationUnavailableError', () => {
        expect(result).toBeInstanceOf(StoreAdministrationUnavailableError);
        expect((result as StoreAdministrationUnavailableError).code).toBe(
          HttpApiResultFixtures.anyFailure.code,
        );
      });
    });
  });
});
