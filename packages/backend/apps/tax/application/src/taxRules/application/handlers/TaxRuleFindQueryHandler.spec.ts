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
import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.js';
import { type TaxRuleFindFilters } from '../models/TaxRuleFindFilters.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import { type TaxRulePersistenceOutputPort } from '../ports/TaxRulePersistenceOutputPort.js';
import { TaxRuleFindQueryHandler } from './TaxRuleFindQueryHandler.js';

describe(TaxRuleFindQueryHandler, () => {
  let taxRulePersistenceOutputPortMock: Mocked<TaxRulePersistenceOutputPort>;
  let taxRuleFindQueryHandler: TaxRuleFindQueryHandler;

  beforeAll(() => {
    taxRulePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxRuleFindQueryHandler = new TaxRuleFindQueryHandler(
      taxRulePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having filters with some malformed identifiers', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          taxRulePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxRuleFixtures.any,
          ]);

          result = await taxRuleFindQueryHandler.handle(
            new TaxRuleFindQuery({
              filters: {
                ids: [TaxRuleFixtures.any.id, 'not-a-uuid'],
                storeIds: [TaxRuleFixtures.any.storeId],
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call taxRulePersistenceOutputPort.findMany() without them', () => {
          expect(
            taxRulePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxRuleFindQuery({
              filters: {
                ids: [TaxRuleFixtures.any.id],
                storeIds: [TaxRuleFixtures.any.storeId],
                taxIds: undefined,
              },
              pagination: { page: 1, pageSize: 10 },
            }),
          );
        });

        it('should return the tax rules', () => {
          expect(result).toStrictEqual([TaxRuleFixtures.any]);
        });
      });
    });

    describe.each<[string, TaxRuleFindFilters]>([
      ['only malformed ids', { ids: ['not-a-uuid'] }],
      ['only malformed store ids', { storeIds: ['not-a-uuid'] }],
      ['only malformed taxIds', { taxIds: ['not-a-uuid'] }],
    ])('having %s', (_: string, filtersFixture: TaxRuleFindFilters) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          result = await taxRuleFindQueryHandler.handle(
            new TaxRuleFindQuery({ filters: filtersFixture }),
          );
        });

        it('should not call taxRulePersistenceOutputPort.findMany()', () => {
          expect(
            taxRulePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });

        it('should return an empty array', () => {
          expect(result).toStrictEqual([]);
        });
      });
    });

    describe('having an invalid page', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await taxRuleFindQueryHandler.handle(
              new TaxRuleFindQuery({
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
