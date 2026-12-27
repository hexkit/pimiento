import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxZoneNotFoundError } from '../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { TaxRelationFixtures } from '../../domain/fixtures/TaxRelationFixtures.js';
import { type Tax } from '../../domain/models/Tax.js';
import { type TaxRelation } from '../../domain/models/TaxRelation.js';
import { TaxScope } from '../../domain/models/TaxScope.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import { TaxInvalidError } from '../models/TaxInvalidError.js';
import { TaxNotFoundError } from '../models/TaxNotFoundError.js';
import { type TaxPersistenceOutputPort } from '../ports/TaxPersistenceOutputPort.js';
import { TaxReferenceChecker } from './TaxReferenceChecker.js';

const STORE_ID_FIXTURE: string = TaxFixtures.any.storeId;

describe(TaxReferenceChecker, () => {
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let taxReferenceChecker: TaxReferenceChecker;

  beforeAll(() => {
    taxPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    taxReferenceChecker = new TaxReferenceChecker(taxPersistenceOutputPortMock);
  });

  describe('.checkRelations', () => {
    describe('having two relations to a line tax of the store', () => {
      describe('when called', () => {
        beforeAll(async () => {
          taxPersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            TaxFixtures.another,
          ]);

          await taxReferenceChecker.checkRelations(STORE_ID_FIXTURE, [
            TaxRelationFixtures.any,
            TaxRelationFixtures.any,
          ]);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the related tax in the store', () => {
          expect(
            taxPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new TaxFindQuery({
              filters: {
                ids: [TaxRelationFixtures.any.relatedTaxId],
                storeIds: [STORE_ID_FIXTURE],
              },
            }),
          );
        });
      });
    });

    describe('having no relations', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await taxReferenceChecker.checkRelations(STORE_ID_FIXTURE, []);
        });

        it('should not find taxes', () => {
          expect(taxPersistenceOutputPortMock.findMany).not.toHaveBeenCalled();
        });
      });
    });

    describe.each<[string, TaxRelation, Tax[], (error: unknown) => boolean]>([
      [
        'a malformed tax id',
        { ...TaxRelationFixtures.any, relatedTaxId: 'not-a-uuid' },
        [],
        TaxNotFoundError.is,
      ],
      [
        'a tax that the store does not have',
        TaxRelationFixtures.any,
        [],
        TaxNotFoundError.is,
      ],
      [
        'an order tax',
        TaxRelationFixtures.any,
        [{ ...TaxFixtures.another, scope: TaxScope.order }],
        TaxInvalidError.is,
      ],
      [
        'a condition with a malformed tax zone id',
        {
          ...TaxRelationFixtures.any,
          conditions: [
            {
              ...TaxConditionFixtures.withTypePlace,
              taxZoneIds: ['not-a-uuid'],
            },
          ],
        },
        [],
        TaxZoneNotFoundError.is,
      ],
    ])(
      'having a relation to %s',
      (
        _: string,
        relationFixture: TaxRelation,
        taxesFixture: Tax[],
        isExpectedError: (error: unknown) => boolean,
      ) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            taxPersistenceOutputPortMock.findMany.mockResolvedValue(
              taxesFixture,
            );

            try {
              await taxReferenceChecker.checkRelations(STORE_ID_FIXTURE, [
                relationFixture,
              ]);
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.resetAllMocks();
          });

          it('should throw the expected error', () => {
            expect(isExpectedError(thrown)).toBe(true);
          });
        });
      },
    );
  });
});
