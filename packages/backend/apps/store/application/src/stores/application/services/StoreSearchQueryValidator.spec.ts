import { beforeAll, describe, expect, it } from 'vitest';

import { StoreSearchQuery } from '../models/StoreSearchQuery.js';
import { StoreSearchQueryInvalidError } from '../models/StoreSearchQueryInvalidError.js';
import { StoreSearchQueryValidator } from './StoreSearchQueryValidator.js';

describe(StoreSearchQueryValidator, () => {
  let storeSearchQueryValidator: StoreSearchQueryValidator;

  beforeAll(() => {
    storeSearchQueryValidator = new StoreSearchQueryValidator();
  });

  describe('.validate', () => {
    describe.each<[string, Partial<StoreSearchQuery>]>([
      ['no criteria', {}],
      ['page 1 and page size 1', { page: 1, pageSize: 1 }],
      ['page size 50', { pageSize: 50 }],
      ['page 1000', { page: 1000 }],
    ])(
      'having %s',
      (_: string, propertiesFixture: Partial<StoreSearchQuery>) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = storeSearchQueryValidator.validate(
              new StoreSearchQuery(propertiesFixture),
            );
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        });
      },
    );

    describe.each<[string, Partial<StoreSearchQuery>]>([
      ['page 0', { page: 0 }],
      ['a negative page', { page: -1 }],
      ['a fractional page', { page: 1.5 }],
      ['a NaN page', { page: Number.NaN }],
      ['an unsafe page', { page: Number.MAX_SAFE_INTEGER + 1 }],
      ['page size 0', { pageSize: 0 }],
      ['page size 51', { pageSize: 51 }],
      ['a fractional page size', { pageSize: 2.5 }],
    ])(
      'having %s',
      (_: string, propertiesFixture: Partial<StoreSearchQuery>) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              storeSearchQueryValidator.validate(
                new StoreSearchQuery(propertiesFixture),
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          it('should throw a StoreSearchQueryInvalidError', () => {
            expect(StoreSearchQueryInvalidError.is(result)).toBe(true);
          });
        });
      },
    );
  });
});
