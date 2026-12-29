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
import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.js';
import { type TaxRequirementFindFilters } from '../models/TaxRequirementFindFilters.js';
import { TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import { type TaxRequirementPersistenceOutputPort } from '../ports/TaxRequirementPersistenceOutputPort.js';
import { TaxRequirementFindQueryHandler } from './TaxRequirementFindQueryHandler.js';

describe(TaxRequirementFindQueryHandler, () => {
  let taxRequirementPersistenceOutputPortMock: Mocked<TaxRequirementPersistenceOutputPort>;
  let taxRequirementFindQueryHandler: TaxRequirementFindQueryHandler;

  beforeAll(() => {
    taxRequirementPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxRequirementFindQueryHandler = new TaxRequirementFindQueryHandler(
      taxRequirementPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having filters with some malformed identifiers and a name within white space', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxRequirementPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [TaxRequirementFixtures.any],
          );

          result = await taxRequirementFindQueryHandler.handle(
            new TaxRequirementFindQuery({
              filters: {
                ids: [TaxRequirementFixtures.any.id, 'not-a-uuid'],
                nameLike: ' Boo ',
                storeIds: [TaxRequirementFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRequirementPersistenceOutputPort.findMany() without them and with the trimmed name', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxRequirementFindQuery({
              filters: {
                ids: [TaxRequirementFixtures.any.id],
                nameLike: 'Boo',
                storeIds: [TaxRequirementFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should return the tax requirements', () => {
          expect(result).toStrictEqual([TaxRequirementFixtures.any]);
        });
      });
    });

    describe.each<[string, TaxRequirementFindFilters]>([
      ['only malformed ids', { ids: ['not-a-uuid'] }],
      ['only malformed store ids', { storeIds: ['not-a-uuid'] }],
    ])('having %s', (_: string, filtersFixture: TaxRequirementFindFilters) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await taxRequirementFindQueryHandler.handle(
            new TaxRequirementFindQuery({ filters: filtersFixture }),
          );
        });

        it('should not call taxRequirementPersistenceOutputPort.findMany()', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.findMany,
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
            await taxRequirementFindQueryHandler.handle(
              new TaxRequirementFindQuery({ filters: { nameLike: ' Bo ' } }),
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
            await taxRequirementFindQueryHandler.handle(
              new TaxRequirementFindQuery({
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
