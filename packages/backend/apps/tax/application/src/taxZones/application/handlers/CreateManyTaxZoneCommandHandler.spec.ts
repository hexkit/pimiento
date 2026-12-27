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
import { TaxZoneCommandFixtures } from '../fixtures/TaxZoneCommandFixtures.js';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.js';
import { CreateManyTaxZoneCommand } from '../models/CreateManyTaxZoneCommand.js';
import { type CreateTaxZoneCommand } from '../models/CreateTaxZoneCommand.js';
import { TaxZoneInvalidError } from '../models/TaxZoneInvalidError.js';
import { type TaxZoneToCreate } from '../models/TaxZoneToCreate.js';
import { type TaxZonePersistenceOutputPort } from '../ports/TaxZonePersistenceOutputPort.js';
import { CreateManyTaxZoneCommandHandler } from './CreateManyTaxZoneCommandHandler.js';

function buildCommandFixture(
  taxZones: readonly TaxZoneToCreate[],
): CreateManyTaxZoneCommand {
  return new CreateManyTaxZoneCommand({
    storeId: TaxZoneFixtures.any.storeId.toUpperCase(),
    taxZones: taxZones.map(
      (taxZone: TaxZoneToCreate): CreateTaxZoneCommand => ({
        ...taxZone,
        id: TaxZoneFixtures.any.id,
      }),
    ),
  });
}

describe(CreateManyTaxZoneCommandHandler, () => {
  let storeReferenceResolverMock: Mocked<StoreReferenceResolver>;
  let taxZonePersistenceOutputPortMock: Mocked<TaxZonePersistenceOutputPort>;
  let createManyTaxZoneCommandHandler: CreateManyTaxZoneCommandHandler;

  beforeAll(() => {
    storeReferenceResolverMock = { resolve: vitest.fn() } as Partial<
      Mocked<StoreReferenceResolver>
    > as Mocked<StoreReferenceResolver>;
    taxZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    createManyTaxZoneCommandHandler = new CreateManyTaxZoneCommandHandler(
      storeReferenceResolverMock,
      taxZonePersistenceOutputPortMock,
    );
  });

  describe('.handle', () => {
    describe('having a valid tax zone', () => {
      describe('when called', () => {
        beforeAll(async () => {
          storeReferenceResolverMock.resolve.mockResolvedValueOnce(
            TaxZoneFixtures.any.storeId,
          );

          await createManyTaxZoneCommandHandler.handle(
            buildCommandFixture([TaxZoneCommandFixtures.anyToCreate]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should resolve the store', () => {
          expect(
            storeReferenceResolverMock.resolve,
          ).toHaveBeenCalledExactlyOnceWith(
            TaxZoneFixtures.any.storeId.toUpperCase(),
          );
        });

        it('should create the tax zone in the resolved store', () => {
          expect(
            taxZonePersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new CreateManyTaxZoneCommand({
              storeId: TaxZoneFixtures.any.storeId,
              taxZones: [
                {
                  ...TaxZoneCommandFixtures.anyToCreate,
                  id: TaxZoneFixtures.any.id,
                },
              ],
            }),
          );
        });
      });
    });

    describe('having no tax zones', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyTaxZoneCommandHandler.handle(buildCommandFixture([]));
        });

        it('should not create anything', () => {
          expect(
            taxZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having an invalid tax zone beside a valid one', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await createManyTaxZoneCommandHandler.handle(
              buildCommandFixture([
                TaxZoneCommandFixtures.anyToCreate,
                { ...TaxZoneCommandFixtures.anyToCreate, name: ' ' },
              ]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        it('should not create anything', () => {
          expect(
            taxZonePersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should throw a TaxZoneInvalidError', () => {
          expect(TaxZoneInvalidError.is(thrown)).toBe(true);
        });
      });
    });
  });
});
