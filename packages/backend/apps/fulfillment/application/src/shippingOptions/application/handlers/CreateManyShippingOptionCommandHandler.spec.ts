import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { PriceSetFixtures } from '../../../priceSets/application/fixtures/PriceSetFixtures.js';
import { type PriceSetOutputPort } from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { ServiceZoneNotFoundError } from '../../../serviceZones/application/models/ServiceZoneNotFoundError.js';
import { ShippingProfileNotFoundError } from '../../../shippingProfiles/application/models/ShippingProfileNotFoundError.js';
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { CreateManyShippingOptionCommand } from '../models/CreateManyShippingOptionCommand.js';
import { type ShippingOptionPersistenceOutputPort } from '../ports/ShippingOptionPersistenceOutputPort.js';
import { type ShippingOptionScopeService } from '../services/ShippingOptionScopeService.js';
import { CreateManyShippingOptionCommandHandler } from './CreateManyShippingOptionCommandHandler.js';

describe(CreateManyShippingOptionCommandHandler, () => {
  let priceSetOutputPortMock: Mocked<PriceSetOutputPort>;
  let shippingOptionPersistenceOutputPortMock: Mocked<ShippingOptionPersistenceOutputPort>;
  let shippingOptionScopeServiceMock: Mocked<ShippingOptionScopeService>;
  let createManyShippingOptionCommandHandler: CreateManyShippingOptionCommandHandler;

  beforeAll(() => {
    priceSetOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      update: vitest.fn(),
    };
    shippingOptionPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    shippingOptionScopeServiceMock = {
      assertServiceZonesOfStore: vitest.fn(),
      assertShippingProfilesOfStore: vitest.fn(),
      findShippingOptionsOfShippingProfile: vitest.fn(),
    } as Partial<
      Mocked<ShippingOptionScopeService>
    > as Mocked<ShippingOptionScopeService>;

    createManyShippingOptionCommandHandler =
      new CreateManyShippingOptionCommandHandler(
        priceSetOutputPortMock,
        shippingOptionPersistenceOutputPortMock,
        shippingOptionScopeServiceMock,
      );
  });

  describe('.handle', () => {
    describe('having shipping options', () => {
      let commandFixture: CreateManyShippingOptionCommand;

      beforeAll(() => {
        commandFixture = new CreateManyShippingOptionCommand({
          shippingOptions: [ShippingOptionFixtures.anyCreateCommand],
          storeId: ShippingOptionFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          priceSetOutputPortMock.createMany.mockResolvedValueOnce([
            PriceSetFixtures.anyId,
          ]);

          result =
            await createManyShippingOptionCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should check the shipping profiles and the service zones belong to the store', () => {
          expect(
            shippingOptionScopeServiceMock.assertShippingProfilesOfStore,
          ).toHaveBeenCalledExactlyOnceWith(
            ShippingOptionFixtures.any.storeId,
            [ShippingOptionFixtures.any.shippingProfileId],
          );
          expect(
            shippingOptionScopeServiceMock.assertServiceZonesOfStore,
          ).toHaveBeenCalledExactlyOnceWith(
            ShippingOptionFixtures.any.storeId,
            [ShippingOptionFixtures.any.serviceZoneId],
          );
        });

        it('should create the price sets', () => {
          expect(
            priceSetOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([PriceSetFixtures.anyToCreate]);
        });

        it('should create the shipping options with their price sets', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([ShippingOptionFixtures.anyPriced]);
        });

        it('should not delete any price set', () => {
          expect(priceSetOutputPortMock.deleteMany).not.toHaveBeenCalled();
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe.each<
        [
          string,
          'assertServiceZonesOfStore' | 'assertShippingProfilesOfStore',
          Error,
        ]
      >([
        [
          'a service zone is of another store',
          'assertServiceZonesOfStore',
          new ServiceZoneNotFoundError(),
        ],
        [
          'a shipping profile is of another store',
          'assertShippingProfilesOfStore',
          new ShippingProfileNotFoundError(),
        ],
      ])(
        'when called, and %s',
        (
          _: string,
          failingCheck:
            | 'assertServiceZonesOfStore'
            | 'assertShippingProfilesOfStore',
          errorFixture: Error,
        ) => {
          let thrown: unknown;

          beforeAll(async () => {
            shippingOptionScopeServiceMock[failingCheck].mockRejectedValueOnce(
              errorFixture,
            );

            try {
              await createManyShippingOptionCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should not create any price set', () => {
            expect(priceSetOutputPortMock.createMany).not.toHaveBeenCalled();
          });

          it('should propagate the error', () => {
            expect(thrown).toBe(errorFixture);
          });
        },
      );

      describe('when called, and the price sets cannot be created', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          priceSetOutputPortMock.createMany.mockRejectedValueOnce(errorFixture);

          try {
            await createManyShippingOptionCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not create any shipping option', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe.each<[string, () => void]>([
        ['the price sets are deleted', (): void => undefined],
        [
          'the price sets cannot be deleted either',
          (): void => {
            priceSetOutputPortMock.deleteMany.mockRejectedValueOnce(
              new Error('price service unavailable'),
            );
          },
        ],
      ])(
        'when called, and the shipping options cannot be created, and %s',
        (_: string, arrangeDeletion: () => void) => {
          let errorFixture: Error;
          let thrown: unknown;

          beforeAll(async () => {
            errorFixture = new Error('database unavailable');

            priceSetOutputPortMock.createMany.mockResolvedValueOnce([
              PriceSetFixtures.anyId,
            ]);
            shippingOptionPersistenceOutputPortMock.createMany.mockRejectedValueOnce(
              errorFixture,
            );
            arrangeDeletion();

            try {
              await createManyShippingOptionCommandHandler.handle(
                commandFixture,
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should delete the price sets', () => {
            expect(
              priceSetOutputPortMock.deleteMany,
            ).toHaveBeenCalledExactlyOnceWith([PriceSetFixtures.anyId]);
          });

          it('should throw the creation error', () => {
            expect(thrown).toBe(errorFixture);
          });
        },
      );
    });

    describe('having no shipping options', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await createManyShippingOptionCommandHandler.handle(
            new CreateManyShippingOptionCommand({
              shippingOptions: [],
              storeId: ShippingOptionFixtures.any.storeId,
            }),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not create anything', () => {
          expect(priceSetOutputPortMock.createMany).not.toHaveBeenCalled();
          expect(
            shippingOptionPersistenceOutputPortMock.createMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
