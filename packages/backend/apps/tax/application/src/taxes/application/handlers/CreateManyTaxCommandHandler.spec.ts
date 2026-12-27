import {
  type Mocked,
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vitest,
} from 'vitest';

import { type StoreReferenceResolver } from '../../../storeDirectory/application/services/StoreReferenceResolver.js';
import { TaxRelationFixtures } from '../../domain/fixtures/TaxRelationFixtures.js';
import { TaxScope } from '../../domain/models/TaxScope.js';
import { TaxCommandFixtures } from '../fixtures/TaxCommandFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { CreateManyTaxCommand } from '../models/CreateManyTaxCommand.js';
import { type CreateTaxCommand } from '../models/CreateTaxCommand.js';
import { TaxInvalidError } from '../models/TaxInvalidError.js';
import { type TaxToCreate } from '../models/TaxToCreate.js';
import { type TaxPersistenceOutputPort } from '../ports/TaxPersistenceOutputPort.js';
import { type TaxReferenceChecker } from '../services/TaxReferenceChecker.js';
import { CreateManyTaxCommandHandler } from './CreateManyTaxCommandHandler.js';

function buildCommandFixture(
  taxes: readonly TaxToCreate[],
): CreateManyTaxCommand {
  return new CreateManyTaxCommand({
    storeId: TaxFixtures.any.storeId.toUpperCase(),
    taxes: taxes.map((tax: TaxToCreate): CreateTaxCommand => ({
      ...tax,
      id: TaxFixtures.any.id,
    })),
  });
}

describe(CreateManyTaxCommandHandler, () => {
  let storeReferenceResolverMock: Mocked<StoreReferenceResolver>;
  let taxReferenceCheckerMock: Mocked<TaxReferenceChecker>;
  let taxPersistenceOutputPortMock: Mocked<TaxPersistenceOutputPort>;
  let createManyTaxCommandHandler: CreateManyTaxCommandHandler;

  beforeAll(() => {
    storeReferenceResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<StoreReferenceResolver>
    > as Mocked<StoreReferenceResolver>;
    taxReferenceCheckerMock = {
      checkRelations: vitest.fn(),
      checkTaxZoneIds: vitest.fn(),
    } as Partial<Mocked<TaxReferenceChecker>> as Mocked<TaxReferenceChecker>;
    taxPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyTaxCommandHandler = new CreateManyTaxCommandHandler(
      storeReferenceResolverMock,
      taxPersistenceOutputPortMock,
      taxReferenceCheckerMock,
    );
  });

  describe('.handle', () => {
    describe('having a valid tax', () => {
      describe('when called', () => {
        beforeAll(async () => {
          storeReferenceResolverMock.resolve.mockResolvedValueOnce(
            TaxFixtures.any.storeId,
          );

          await createManyTaxCommandHandler.handle(
            buildCommandFixture([TaxCommandFixtures.anyToCreate]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the store', () => {
          expect(
            storeReferenceResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxFixtures.any.storeId.toUpperCase(),
          );
        });

        it('should create the tax in the resolved store', () => {
          expect(
            taxPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxCommand({
              storeId: TaxFixtures.any.storeId,
              taxes: [
                {
                  ...TaxCommandFixtures.anyToCreate,
                  id: TaxFixtures.any.id,
                },
              ],
            }),
          );
        });
      });
    });

    describe('having no taxes', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyTaxCommandHandler.handle(buildCommandFixture([]));
        });

        it('should not create anything', () => {
          expect(
            taxPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid tax beside a valid one', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyTaxCommandHandler.handle(
              buildCommandFixture([
                TaxCommandFixtures.anyToCreate,
                { ...TaxCommandFixtures.anyToCreate, name: ' ' },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should not create anything', () => {
          expect(
            taxPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxInvalidError', () => {
          expect(TaxInvalidError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a tax with a relation and uppercase ids', () => {
      describe('when called', () => {
        beforeAll(async () => {
          storeReferenceResolverMock.resolve.mockResolvedValueOnce(
            TaxFixtures.any.storeId,
          );

          await createManyTaxCommandHandler.handle(
            buildCommandFixture([
              {
                ...TaxCommandFixtures.anyToCreate,
                relations: [
                  {
                    ...TaxRelationFixtures.any,
                    relatedTaxId:
                      TaxRelationFixtures.any.relatedTaxId.toUpperCase(),
                  },
                ],
                taxZoneId: TaxFixtures.any.taxZoneId.toUpperCase(),
              },
            ]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should check the tax zone', () => {
          expect(
            taxReferenceCheckerMock.checkTaxZoneIds,
          ).toHaveBeenCalledExactlyOnceWith([TaxFixtures.any.taxZoneId]);
        });

        it('should check the relation in the resolved store', () => {
          expect(
            taxReferenceCheckerMock.checkRelations,
          ).toHaveBeenCalledExactlyOnceWith(TaxFixtures.any.storeId, [
            TaxRelationFixtures.any,
          ]);
        });

        it('should create the tax with lowercase ids', () => {
          expect(
            taxPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxCommand({
              storeId: TaxFixtures.any.storeId,
              taxes: [
                {
                  ...TaxCommandFixtures.toCreateWithRelation,
                  id: TaxFixtures.any.id,
                },
              ],
            }),
          );
        });
      });
    });

    describe('having an order tax with a relation', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyTaxCommandHandler.handle(
              buildCommandFixture([
                {
                  ...TaxCommandFixtures.toCreateWithRelation,
                  scope: TaxScope.order,
                },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should throw a TaxInvalidError', () => {
          expect(TaxInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
