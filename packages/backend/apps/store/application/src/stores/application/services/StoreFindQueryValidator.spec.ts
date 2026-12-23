import { beforeAll, describe, expect, it } from 'vitest';

import { StoreFindQuery } from '../models/StoreFindQuery.js';
import { StoreFindQueryInvalidError } from '../models/StoreFindQueryInvalidError.js';
import { StoreFindQueryValidator } from './StoreFindQueryValidator.js';

type StoreFindQueryProperties = ConstructorParameters<typeof StoreFindQuery>[0];

describe(StoreFindQueryValidator, () => {
  let storeFindQueryValidator: StoreFindQueryValidator;

  beforeAll(() => {
    storeFindQueryValidator = new StoreFindQueryValidator();
  });

  describe('.validate', () => {
    describe.each<[string, StoreFindQueryProperties]>([
      ['no filters', { filters: {} }],
      [
        'page 1 and page size 1',
        { filters: {}, pagination: { page: 1, pageSize: 1 } },
      ],
      ['page size 50', { filters: {}, pagination: { page: 1, pageSize: 50 } }],
      ['page 1000', { filters: {}, pagination: { page: 1000, pageSize: 10 } }],
      ['a nameLike of 3 code points', { filters: { nameLike: 'mai' } }],
      ['a nameLike of 3 astral code points', { filters: { nameLike: '🌶🌶🌶' } }],
      [
        'a nameLike of 3 code points within white space',
        { filters: { nameLike: ' mai ' } },
      ],
    ])(
      'having %s',
      (_: string, propertiesFixture: StoreFindQueryProperties) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            result = storeFindQueryValidator.validate(
              new StoreFindQuery(propertiesFixture),
            );
          });

          it('should return undefined', () => {
            expect(result).toBeUndefined();
          });
        });
      },
    );

    describe.each<[string, StoreFindQueryProperties]>([
      ['page 0', { filters: {}, pagination: { page: 0, pageSize: 10 } }],
      [
        'a negative page',
        { filters: {}, pagination: { page: -1, pageSize: 10 } },
      ],
      [
        'a fractional page',
        { filters: {}, pagination: { page: 1.5, pageSize: 10 } },
      ],
      [
        'a NaN page',
        { filters: {}, pagination: { page: Number.NaN, pageSize: 10 } },
      ],
      [
        'an unsafe page',
        {
          filters: {},
          pagination: { page: Number.MAX_SAFE_INTEGER + 1, pageSize: 10 },
        },
      ],
      ['page size 0', { filters: {}, pagination: { page: 1, pageSize: 0 } }],
      ['page size 51', { filters: {}, pagination: { page: 1, pageSize: 51 } }],
      [
        'a fractional page size',
        { filters: {}, pagination: { page: 1, pageSize: 2.5 } },
      ],
      ['a nameLike of 2 code points', { filters: { nameLike: 'ma' } }],
      ['an empty nameLike', { filters: { nameLike: '' } }],
      ['a nameLike of 2 astral code points', { filters: { nameLike: '🌶🌶' } }],
      [
        'a nameLike of 2 code points within white space',
        { filters: { nameLike: '  ma  ' } },
      ],
    ])(
      'having %s',
      (_: string, propertiesFixture: StoreFindQueryProperties) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(() => {
            try {
              storeFindQueryValidator.validate(
                new StoreFindQuery(propertiesFixture),
              );
            } catch (error: unknown) {
              result = error;
            }
          });

          it('should throw a StoreFindQueryInvalidError', () => {
            expect(StoreFindQueryInvalidError.is(result)).toBe(true);
          });
        });
      },
    );
  });
});
