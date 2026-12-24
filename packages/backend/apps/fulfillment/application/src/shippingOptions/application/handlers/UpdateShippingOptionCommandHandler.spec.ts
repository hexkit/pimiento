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
import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import { UpdateShippingOptionCommand } from '../models/UpdateShippingOptionCommand.js';
import { type ShippingOptionPersistenceOutputPort } from '../ports/ShippingOptionPersistenceOutputPort.js';
import { type ShippingOptionScopeService } from '../services/ShippingOptionScopeService.js';
import { UpdateShippingOptionCommandHandler } from './UpdateShippingOptionCommandHandler.js';

describe(UpdateShippingOptionCommandHandler, () => {
  let priceSetOutputPortMock: Mocked<PriceSetOutputPort>;
  let shippingOptionPersistenceOutputPortMock: Mocked<ShippingOptionPersistenceOutputPort>;
  let shippingOptionScopeServiceMock: Mocked<ShippingOptionScopeService>;
  let updateShippingOptionCommandHandler: UpdateShippingOptionCommandHandler;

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

    updateShippingOptionCommandHandler = new UpdateShippingOptionCommandHandler(
      priceSetOutputPortMock,
      shippingOptionPersistenceOutputPortMock,
      shippingOptionScopeServiceMock,
    );
  });

  describe('.handle', () => {
    describe('having a name, a service zone and a price set', () => {
      let commandFixture: UpdateShippingOptionCommand;

      beforeAll(() => {
        commandFixture = new UpdateShippingOptionCommand({
          id: ShippingOptionFixtures.any.id,
          name: 'Economy',
          priceSet: PriceSetFixtures.anyToCreate,
          serviceZoneId: ShippingOptionFixtures.any.serviceZoneId,
          shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
          storeId: ShippingOptionFixtures.any.storeId,
        });
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );

          result =
            await updateShippingOptionCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the shipping option of the shipping profile', () => {
          expect(
            shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile,
          ).toHaveBeenCalledExactlyOnceWith(
            ShippingOptionFixtures.any.storeId,
            ShippingOptionFixtures.any.shippingProfileId,
            [ShippingOptionFixtures.any.id],
          );
        });

        it('should check the service zone belongs to the store', () => {
          expect(
            shippingOptionScopeServiceMock.assertServiceZonesOfStore,
          ).toHaveBeenCalledExactlyOnceWith(
            ShippingOptionFixtures.any.storeId,
            [ShippingOptionFixtures.any.serviceZoneId],
          );
        });

        it('should update the price set', () => {
          expect(priceSetOutputPortMock.update).toHaveBeenCalledExactlyOnceWith(
            {
              id: ShippingOptionFixtures.any.priceSetId,
              prices: [PriceSetFixtures.anyPrice],
            },
          );
        });

        it('should update the shipping option', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });

      describe('when called, and the shipping option is of another shipping profile', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new ShippingOptionNotFoundError();

          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateShippingOptionCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not update anything', () => {
          expect(priceSetOutputPortMock.update).not.toHaveBeenCalled();
          expect(
            shippingOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and the service zone is of another store', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new ServiceZoneNotFoundError();

          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          shippingOptionScopeServiceMock.assertServiceZonesOfStore.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await updateShippingOptionCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not update anything', () => {
          expect(priceSetOutputPortMock.update).not.toHaveBeenCalled();
          expect(
            shippingOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });

      describe('when called, and the price set cannot be updated', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('price service unavailable');

          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );
          priceSetOutputPortMock.update.mockRejectedValueOnce(errorFixture);

          try {
            await updateShippingOptionCommandHandler.handle(commandFixture);
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not update the shipping option', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.update,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having only a name', () => {
      describe('when called', () => {
        let commandFixture: UpdateShippingOptionCommand;

        beforeAll(async () => {
          commandFixture = new UpdateShippingOptionCommand({
            id: ShippingOptionFixtures.any.id,
            name: 'Economy',
            shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
            storeId: ShippingOptionFixtures.any.storeId,
          });

          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );

          await updateShippingOptionCommandHandler.handle(commandFixture);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not check any service zone', () => {
          expect(
            shippingOptionScopeServiceMock.assertServiceZonesOfStore,
          ).not.toHaveBeenCalled();
        });

        it('should not update the price set', () => {
          expect(priceSetOutputPortMock.update).not.toHaveBeenCalled();
        });

        it('should update the shipping option', () => {
          expect(
            shippingOptionPersistenceOutputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith(commandFixture);
        });
      });
    });
  });
});
