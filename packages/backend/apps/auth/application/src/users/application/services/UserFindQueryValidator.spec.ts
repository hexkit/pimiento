import { beforeAll, describe, expect, it } from 'vitest';

import { UserFindQuery } from '../models/UserFindQuery.js';
import { UserFindQueryInvalidError } from '../models/UserFindQueryInvalidError.js';
import { UserFindQueryValidator } from './UserFindQueryValidator.js';

describe(UserFindQueryValidator, () => {
  let userFindQueryValidator: UserFindQueryValidator;

  beforeAll(() => {
    userFindQueryValidator = new UserFindQueryValidator();
  });

  describe('.validate', () => {
    describe.each<[string, Partial<UserFindQuery>]>([
      ['no criteria', {}],
      ['an emailLike of 3 code points', { emailLike: 'smi' }],
      ['an emailLike of 3 astral code points', { emailLike: '😀😀😀' }],
      [
        'an emailLike of 3 code points within white space',
        { emailLike: ' smi ' },
      ],
      ['page 1 and page size 1', { page: 1, pageSize: 1 }],
      ['page size 50', { pageSize: 50 }],
      ['page 1000', { page: 1000 }],
      ['no ids', { ids: [] }],
      ['50 ids', { ids: Array.from({ length: 50 }, (): string => 'id') }],
    ])('having %s', (_: string, propertiesFixture: Partial<UserFindQuery>) => {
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

    describe.each<[string, Partial<UserFindQuery>]>([
      ['an emailLike of 2 code points', { emailLike: 'sm' }],
      ['an empty emailLike', { emailLike: '' }],
      [
        'an emailLike of 2 code points within white space',
        { emailLike: '  sm  ' },
      ],
      ['page 0', { page: 0 }],
      ['a negative page', { page: -1 }],
      ['a fractional page', { page: 1.5 }],
      ['a NaN page', { page: Number.NaN }],
      ['an unsafe page', { page: Number.MAX_SAFE_INTEGER + 1 }],
      ['page size 0', { pageSize: 0 }],
      ['page size 51', { pageSize: 51 }],
      ['a fractional page size', { pageSize: 2.5 }],
      ['51 ids', { ids: Array.from({ length: 51 }, (): string => 'id') }],
    ])('having %s', (_: string, propertiesFixture: Partial<UserFindQuery>) => {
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
