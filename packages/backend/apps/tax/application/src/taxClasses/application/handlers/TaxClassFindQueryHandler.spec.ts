import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxFindQueryInvalidError } from '../../../finds/application/models/TaxFindQueryInvalidError.js';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.js';
import { type TaxClassFindFilters } from '../models/TaxClassFindFilters.js';
import { TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import { type TaxClassPersistenceOutputPort } from '../ports/TaxClassPersistenceOutputPort.js';
import { TaxClassFindQueryHandler } from './TaxClassFindQueryHandler.js';

describe(TaxClassFindQueryHandler, () => {
  let taxClassPersistenceOutputPortMock: Mocked<TaxClassPersistenceOutputPort>;
  let taxClassFindQueryHandler: TaxClassFindQueryHandler;

  beforeAll(() => {
    taxClassPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxClassFindQueryHandler = new TaxClassFindQueryHandler(
      taxClassPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having filters with some malformed identifiers and a name within white space', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxClassPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxClassFixtures.any,
          ]);

          result = await taxClassFindQueryHandler.handle(
            new TaxClassFindQuery({
              filters: {
                ids: [TaxClassFixtures.any.id, 'not-a-uuid'],
                nameLike: ' Boo ',
                storeIds: [TaxClassFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxClassPersistenceOutputPort.findMany() without them and with the trimmed name', () => {
          expect(
            taxClassPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxClassFindQuery({
              filters: {
                ids: [TaxClassFixtures.any.id],
                nameLike: 'Boo',
                storeIds: [TaxClassFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should return the tax classes', () => {
          expect(result).toStrictEqual([TaxClassFixtures.any]);
        });
      });
    });

    describe.each<[string, TaxClassFindFilters]>([
      ['only malformed ids', { ids: ['not-a-uuid'] }],
      ['only malformed store ids', { storeIds: ['not-a-uuid'] }],
    ])('having %s', (_: string, filtersFixture: TaxClassFindFilters) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await taxClassFindQueryHandler.handle(
            new TaxClassFindQuery({ filters: filtersFixture }),
          );
        });

        it('should not call taxClassPersistenceOutputPort.findMany()', () => {
          expect(
            taxClassPersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty array', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having a name shorter than 3 characters', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxClassFindQueryHandler.handle(
              new TaxClassFindQuery({ filters: { nameLike: ' Bo ' } }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxFindQueryInvalidError', () => {
          expect(TaxFindQueryInvalidError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having an invalid page', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxClassFindQueryHandler.handle(
              new TaxClassFindQuery({
                filters: {},
                pagination: { page: 0, pageSize: 10 },
              }),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxFindQueryInvalidError', () => {
          expect(TaxFindQueryInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
