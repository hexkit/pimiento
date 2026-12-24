import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { ShippingOptionFixtures } from '../fixtures/ShippingOptionFixtures.js';
import { DeleteManyShippingOptionCommand } from '../models/DeleteManyShippingOptionCommand.js';
import { ShippingOptionNotFoundError } from '../models/ShippingOptionNotFoundError.js';
import { type ShippingOptionRemovalService } from '../services/ShippingOptionRemovalService.js';
import { type ShippingOptionScopeService } from '../services/ShippingOptionScopeService.js';
import { DeleteManyShippingOptionCommandHandler } from './DeleteManyShippingOptionCommandHandler.js';

function buildCommandFixture(
  ids: readonly string[],
): DeleteManyShippingOptionCommand {
  return new DeleteManyShippingOptionCommand({
    ids,
    shippingProfileId: ShippingOptionFixtures.any.shippingProfileId,
    storeId: ShippingOptionFixtures.any.storeId,
  });
}

describe(DeleteManyShippingOptionCommandHandler, () => {
  let shippingOptionRemovalServiceMock: Mocked<ShippingOptionRemovalService>;
  let shippingOptionScopeServiceMock: Mocked<ShippingOptionScopeService>;
  let deleteManyShippingOptionCommandHandler: DeleteManyShippingOptionCommandHandler;

  beforeAll(() => {
    shippingOptionRemovalServiceMock = {
      remove: vitest.fn(),
    } as Partial<
      Mocked<ShippingOptionRemovalService>
    > as Mocked<ShippingOptionRemovalService>;
    shippingOptionScopeServiceMock = {
      assertServiceZonesOfStore: vitest.fn(),
      assertShippingProfilesOfStore: vitest.fn(),
      findShippingOptionsOfShippingProfile: vitest.fn(),
    } as Partial<
      Mocked<ShippingOptionScopeService>
    > as Mocked<ShippingOptionScopeService>;

    deleteManyShippingOptionCommandHandler =
      new DeleteManyShippingOptionCommandHandler(
        shippingOptionRemovalServiceMock,
        shippingOptionScopeServiceMock,
      );
  });

  describe('.handle', () => {
    describe('having shipping options of the shipping profile', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockResolvedValueOnce(
            [ShippingOptionFixtures.any],
          );

          result = await deleteManyShippingOptionCommandHandler.handle(
            buildCommandFixture([ShippingOptionFixtures.any.id]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the shipping options of the shipping profile', () => {
          expect(
            shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile,
          ).toHaveBeenCalledExactlyOnceWith(
            ShippingOptionFixtures.any.storeId,
            ShippingOptionFixtures.any.shippingProfileId,
            [ShippingOptionFixtures.any.id],
          );
        });

        it('should remove the shipping options', () => {
          expect(
            shippingOptionRemovalServiceMock.remove,
          ).toHaveBeenCalledExactlyOnceWith([ShippingOptionFixtures.any]);
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a shipping option of another shipping profile', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new ShippingOptionNotFoundError();

          shippingOptionScopeServiceMock.findShippingOptionsOfShippingProfile.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await deleteManyShippingOptionCommandHandler.handle(
              buildCommandFixture([ShippingOptionFixtures.any.id]),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not remove any shipping option', () => {
          expect(
            shippingOptionRemovalServiceMock.remove,
          ).not.toHaveBeenCalled();
        });

        it('should propagate the error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });

    describe('having no identifiers', () => {
      describe('when called', () => {
        beforeAll(async () => {
          await deleteManyShippingOptionCommandHandler.handle(
            buildCommandFixture([]),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should not remove any shipping option', () => {
          expect(
            shippingOptionRemovalServiceMock.remove,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
