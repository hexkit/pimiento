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
import { TaxRequirementCommandFixtures } from '../fixtures/TaxRequirementCommandFixtures.js';
import { TaxRequirementFixtures } from '../fixtures/TaxRequirementFixtures.js';
import { CreateManyTaxRequirementCommand } from '../models/CreateManyTaxRequirementCommand.js';
import { type CreateTaxRequirementCommand } from '../models/CreateTaxRequirementCommand.js';
import { TaxRequirementInvalidError } from '../models/TaxRequirementInvalidError.js';
import { type TaxRequirementToCreate } from '../models/TaxRequirementToCreate.js';
import { type TaxRequirementPersistenceOutputPort } from '../ports/TaxRequirementPersistenceOutputPort.js';
import { CreateManyTaxRequirementCommandHandler } from './CreateManyTaxRequirementCommandHandler.js';

function buildCommandFixture(
  taxRequirements: readonly TaxRequirementToCreate[],
): CreateManyTaxRequirementCommand {
  return new CreateManyTaxRequirementCommand({
    storeId: TaxRequirementFixtures.any.storeId.toUpperCase(),
    taxRequirements: taxRequirements.map(
      (
        taxRequirement: TaxRequirementToCreate,
      ): CreateTaxRequirementCommand => ({
        ...taxRequirement,
        id: TaxRequirementFixtures.any.id,
      }),
    ),
  });
}

describe(CreateManyTaxRequirementCommandHandler, () => {
  let storeReferenceResolverMock: Mocked<StoreReferenceResolver>;
  let taxRequirementPersistenceOutputPortMock: Mocked<TaxRequirementPersistenceOutputPort>;
  let createManyTaxRequirementCommandHandler: CreateManyTaxRequirementCommandHandler;

  beforeAll(() => {
    storeReferenceResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<StoreReferenceResolver>
    > as Mocked<StoreReferenceResolver>;
    taxRequirementPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyTaxRequirementCommandHandler =
      new CreateManyTaxRequirementCommandHandler(
        storeReferenceResolverMock,
        taxRequirementPersistenceOutputPortMock,
      );
  });

  describe('.handle', () => {
    describe('having a valid tax requirement', () => {
      describe('when called', () => {
        beforeAll(async () => {
          storeReferenceResolverMock.resolve.mockResolvedValueOnce(
            TaxRequirementFixtures.any.storeId,
          );

          await createManyTaxRequirementCommandHandler.handle(
            buildCommandFixture([TaxRequirementCommandFixtures.anyToCreate]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the store', () => {
          expect(
            storeReferenceResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxRequirementFixtures.any.storeId.toUpperCase(),
          );
        });

        it('should create the tax requirement in the resolved store', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxRequirementCommand({
              storeId: TaxRequirementFixtures.any.storeId,
              taxRequirements: [
                {
                  ...TaxRequirementCommandFixtures.anyToCreate,
                  id: TaxRequirementFixtures.any.id,
                },
              ],
            }),
          );
        });
      });
    });

    describe('having no tax requirements', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyTaxRequirementCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        it('should not create anything', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid tax requirement beside a valid one', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyTaxRequirementCommandHandler.handle(
              buildCommandFixture([
                TaxRequirementCommandFixtures.anyToCreate,
                { ...TaxRequirementCommandFixtures.anyToCreate, name: ' ' },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should not create anything', () => {
          expect(
            taxRequirementPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxRequirementInvalidError', () => {
          expect(TaxRequirementInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
