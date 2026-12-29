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
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.js';
import { type TaxZoneFindFilters } from '../models/TaxZoneFindFilters.js';
import { TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import { type TaxZonePersistenceOutputPort } from '../ports/TaxZonePersistenceOutputPort.js';
import { TaxZoneFindQueryHandler } from './TaxZoneFindQueryHandler.js';

describe(TaxZoneFindQueryHandler, () => {
  let taxZonePersistenceOutputPortMock: Mocked<TaxZonePersistenceOutputPort>;
  let taxZoneFindQueryHandler: TaxZoneFindQueryHandler;

  beforeAll(() => {
    taxZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxZoneFindQueryHandler = new TaxZoneFindQueryHandler(
      taxZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having filters with some malformed identifiers and a name within white space', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxZoneFixtures.any,
          ]);

          result = await taxZoneFindQueryHandler.handle(
            new TaxZoneFindQuery({
              filters: {
                ids: [TaxZoneFixtures.any.id, 'not-a-uuid'],
                nameLike: ' Boo ',
                storeIds: [TaxZoneFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxZonePersistenceOutputPort.findMany() without them and with the trimmed name', () => {
          expect(
            taxZonePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxZoneFindQuery({
              filters: {
                ids: [TaxZoneFixtures.any.id],
                nameLike: 'Boo',
                storeIds: [TaxZoneFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should return the tax zones', () => {
          expect(result).toStrictEqual([TaxZoneFixtures.any]);
        });
      });
    });

    describe.each<[string, TaxZoneFindFilters]>([
      ['only malformed ids', { ids: ['not-a-uuid'] }],
      ['only malformed store ids', { storeIds: ['not-a-uuid'] }],
    ])('having %s', (_: string, filtersFixture: TaxZoneFindFilters) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await taxZoneFindQueryHandler.handle(
            new TaxZoneFindQuery({ filters: filtersFixture }),
          );
        });

        it('should not call taxZonePersistenceOutputPort.findMany()', () => {
          expect(
            taxZonePersistenceOutputPortMock.findMany,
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
            await taxZoneFindQueryHandler.handle(
              new TaxZoneFindQuery({ filters: { nameLike: ' Bo ' } }),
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
            await taxZoneFindQueryHandler.handle(
              new TaxZoneFindQuery({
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
