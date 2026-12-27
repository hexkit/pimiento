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
import { TaxClassCommandFixtures } from '../fixtures/TaxClassCommandFixtures.js';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.js';
import { CreateManyTaxClassCommand } from '../models/CreateManyTaxClassCommand.js';
import { type CreateTaxClassCommand } from '../models/CreateTaxClassCommand.js';
import { TaxClassInvalidError } from '../models/TaxClassInvalidError.js';
import { type TaxClassToCreate } from '../models/TaxClassToCreate.js';
import { type TaxClassPersistenceOutputPort } from '../ports/TaxClassPersistenceOutputPort.js';
import { CreateManyTaxClassCommandHandler } from './CreateManyTaxClassCommandHandler.js';

function buildCommandFixture(
  taxClasses: readonly TaxClassToCreate[],
): CreateManyTaxClassCommand {
  return new CreateManyTaxClassCommand({
    storeId: TaxClassFixtures.any.storeId.toUpperCase(),
    taxClasses: taxClasses.map(
      (taxClass: TaxClassToCreate): CreateTaxClassCommand => ({
        ...taxClass,
        id: TaxClassFixtures.any.id,
      }),
    ),
  });
}

describe(CreateManyTaxClassCommandHandler, () => {
  let storeReferenceResolverMock: Mocked<StoreReferenceResolver>;
  let taxClassPersistenceOutputPortMock: Mocked<TaxClassPersistenceOutputPort>;
  let createManyTaxClassCommandHandler: CreateManyTaxClassCommandHandler;

  beforeAll(() => {
    storeReferenceResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<StoreReferenceResolver>
    > as Mocked<StoreReferenceResolver>;
    taxClassPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyTaxClassCommandHandler = new CreateManyTaxClassCommandHandler(
      storeReferenceResolverMock,
      taxClassPersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a valid tax class', () => {
      describe('when called', () => {
        beforeAll(async () => {
          storeReferenceResolverMock.resolve.mockResolvedValueOnce(
            TaxClassFixtures.any.storeId,
          );

          await createManyTaxClassCommandHandler.handle(
            buildCommandFixture([TaxClassCommandFixtures.anyToCreate]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the store', () => {
          expect(
            storeReferenceResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxClassFixtures.any.storeId.toUpperCase(),
          );
        });

        it('should create the tax class in the resolved store', () => {
          expect(
            taxClassPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxClassCommand({
              storeId: TaxClassFixtures.any.storeId,
              taxClasses: [
                {
                  ...TaxClassCommandFixtures.anyToCreate,
                  id: TaxClassFixtures.any.id,
                },
              ],
            }),
          );
        });
      });
    });

    describe('having no tax classes', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyTaxClassCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        it('should not create anything', () => {
          expect(
            taxClassPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid tax class beside a valid one', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyTaxClassCommandHandler.handle(
              buildCommandFixture([
                TaxClassCommandFixtures.anyToCreate,
                { ...TaxClassCommandFixtures.anyToCreate, name: ' ' },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should not create anything', () => {
          expect(
            taxClassPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxClassInvalidError', () => {
          expect(TaxClassInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
