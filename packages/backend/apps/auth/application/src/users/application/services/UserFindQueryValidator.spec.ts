import { beforeAll, describe, expect, it } from 'vitest';

import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserFindQueryInvalidError } from '../models/UserFindQueryInvalidError.js';
import { UserFindQueryValidator } from './UserFindQueryValidator.js';

type UserFindQueryProperties = ConstructorParameters<typeof UserFindQuery>[0];

describe(UserFindQueryValidator, () => {
  let userFindQueryValidator: UserFindQueryValidator;

  beforeAll(() => {
    userFindQueryValidator = new UserFindQueryValidator();
  });

  describe('.validate', () => {
    describe.each<[string, UserFindQueryProperties]>([
      ['no filters', { filters: {} }],
      ['an emailLike of 3 code points', { filters: { emailLike: 'smi' } }],
      [
        'an emailLike of 3 astral code points',
        { filters: { emailLike: '😀😀😀' } },
      ],
      [
        'an emailLike of 3 code points within white space',
        { filters: { emailLike: ' smi ' } },
      ],
      [
        'page 1 and page size 1',
        { filters: {}, pagination: { page: 1, pageSize: 1 } },
      ],
      ['page size 50', { filters: {}, pagination: { page: 1, pageSize: 50 } }],
      ['page 1000', { filters: {}, pagination: { page: 1000, pageSize: 10 } }],
      ['no ids', { filters: { ids: [] } }],
      [
        '50 ids',
        { filters: { ids: Array.from({ length: 50 }, (): string => 'id') } },
      ],
    ])('having %s', (_: string, propertiesFixture: UserFindQueryProperties) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = userFindQueryValidator.validate(
            new UserFindQuery(propertiesFixture),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe.each<[string, UserFindQueryProperties]>([
      ['an emailLike of 2 code points', { filters: { emailLike: 'sm' } }],
      ['an empty emailLike', { filters: { emailLike: '' } }],
      [
        'an emailLike of 2 code points within white space',
        { filters: { emailLike: '  sm  ' } },
      ],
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
      [
        '51 ids',
        { filters: { ids: Array.from({ length: 51 }, (): string => 'id') } },
      ],
    ])('having %s', (_: string, propertiesFixture: UserFindQueryProperties) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          try {
            userFindQueryValidator.validate(
              new UserFindQuery(propertiesFixture),
            );
          } catch (error: unknown) {
            result = error;
          }
        });

        it('should throw a UserFindQueryInvalidError', () => {
          expect(UserFindQueryInvalidError.is(result)).toBe(true);
        });
      });
    });
  });
});
