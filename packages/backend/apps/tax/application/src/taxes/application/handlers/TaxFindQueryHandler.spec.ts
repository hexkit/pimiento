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
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { type TaxFindFilters } from '../models/TaxFindFilters.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { type TaxPersistenceOutputPort } from '../ports/TaxPersistenceOutputPort.js';
import { TaxFindQueryHandler } from './TaxFindQueryHandler.js';

describe(TaxFindQueryHandler, () => {
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let taxFindQueryHandler: TaxFindQueryHandler;

  beforeAll(() => {
    taxPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxFindQueryHandler = new TaxFindQueryHandler(taxPersistenceOutputPortMock);
  });

  describe('.handle', () => {
    describe('having filters with some malformed identifiers and a name within white space', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxFixtures.any,
          ]);

          result = await taxFindQueryHandler.handle(
            new TaxFindQuery({
              filters: {
                ids: [TaxFixtures.any.id, 'not-a-uuid'],
                nameLike: ' Boo ',
                storeIds: [TaxFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxPersistenceOutputPort.findMany() without them and with the trimmed name', () => {
          expect(
            taxPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxFindQuery({
              filters: {
                ids: [TaxFixtures.any.id],
                nameLike: 'Boo',
                storeIds: [TaxFixtures.any.storeId],
                taxZoneIds: undefined,
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should return the taxes', () => {
          expect(result).toStrictEqual([TaxFixtures.any]);
        });
      });
    });

    describe.each<[string, TaxFindFilters]>([
      ['only malformed ids', { ids: ['not-a-uuid'] }],
      ['only malformed store ids', { storeIds: ['not-a-uuid'] }],
      ['only malformed taxZoneIds', { taxZoneIds: ['not-a-uuid'] }],
    ])('having %s', (_: string, filtersFixture: TaxFindFilters) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await taxFindQueryHandler.handle(
            new TaxFindQuery({ filters: filtersFixture }),
          );
        });

        it('should not call taxPersistenceOutputPort.findMany()', () => {
          expect(taxPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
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
            await taxFindQueryHandler.handle(
              new TaxFindQuery({ filters: { nameLike: ' Bo ' } }),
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
            await taxFindQueryHandler.handle(
              new TaxFindQuery({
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
