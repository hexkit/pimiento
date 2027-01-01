import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { FulfillmentSetFindQuery } from '../../../fulfillmentSets/application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { type FulfillmentSetPersistenceOutputPort } from '../../../fulfillmentSets/application/ports/FulfillmentSetPersistenceOutputPort.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../models/ServiceZoneNotFoundError.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from './ServiceZoneScopeService.js';

describe(ServiceZoneScopeService, () => {
  let fulfillmentSetPersistenceOutputPortMock: Mocked<FulfillmentSetPersistenceOutputPort>;
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let serviceZoneScopeService: ServiceZoneScopeService;

  beforeAll(() => {
    fulfillmentSetPersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    serviceZoneScopeService = new ServiceZoneScopeService(
      fulfillmentSetPersistenceOutputPortMock,
      serviceZonePersistenceOutputPortMock,
    );
  });

  describe('.assertFulfillmentSetsOfStore', () => {
    describe('having a fulfillment set of the store', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [FulfillmentSetFixtures.any],
          );

          result = await serviceZoneScopeService.assertFulfillmentSetsOfStore(
            FulfillmentSetFixtures.any.storeId,
            [FulfillmentSetFixtures.any.id],
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the fulfillment set within the store', () => {
          expect(
            fulfillmentSetPersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new FulfillmentSetFindQuery({
              filters: {
                ids: [FulfillmentSetFixtures.any.id],
                storeIds: [FulfillmentSetFixtures.any.storeId],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a fulfillment set the store does not have', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          fulfillmentSetPersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

          try {
            await serviceZoneScopeService.assertFulfillmentSetsOfStore(
              FulfillmentSetFixtures.any.storeId,
              [FulfillmentSetFixtures.any.id],
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentSetNotFoundError', () => {
          expect(FulfillmentSetNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe.each<[string, string, string]>([
      ['a malformed store id', 'not-a-uuid', FulfillmentSetFixtures.any.id],
      [
        'a malformed fulfillment set id',
        FulfillmentSetFixtures.any.storeId,
        'not-a-uuid',
      ],
    ])(
      'having %s',
      (_: string, storeIdFixture: string, fulfillmentSetIdFixture: string) => {
        describe('when called', () => {
          let thrown: unknown;

          beforeAll(async () => {
            try {
              await serviceZoneScopeService.assertFulfillmentSetsOfStore(
                storeIdFixture,
                [fulfillmentSetIdFixture],
              );
            } catch (error: unknown) {
              thrown = error;
            }
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should throw a FulfillmentSetNotFoundError', () => {
            expect(FulfillmentSetNotFoundError.is(thrown)).toBe(true);
          });

          it('should not call fulfillmentSetPersistenceOutputPort.findMany()', () => {
            expect(
              fulfillmentSetPersistenceOutputPortMock.findMany,
            ).not.toHaveBeenCalled();
          });
        });
      },
    );
  });

  describe('.assertServiceZonesOfFulfillmentSet', () => {
    describe('having a service zone of the fulfillment set', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          serviceZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce([
            ServiceZoneFixtures.any,
          ]);

          result =
            await serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
              ServiceZoneFixtures.any.fulfillmentSetId,
              [ServiceZoneFixtures.any.id],
            );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should find the service zone within the fulfillment set', () => {
          expect(
            serviceZonePersistenceOutputPortMock.findMany,
          ).toHaveBeenCalledExactlyOnceWith(
            new ServiceZoneFindQuery({
              filters: {
                fulfillmentSetIds: [ServiceZoneFixtures.any.fulfillmentSetId],
                ids: [ServiceZoneFixtures.any.id],
              },
            }),
          );
        });

        it('should return undefined', () => {
          expect(result).toBeUndefined();
        });
      });
    });

    describe('having a service zone the fulfillment set does not have', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          serviceZonePersistenceOutputPortMock.findMany.mockResolvedValueOnce(
            [],
          );

          try {
            await serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
              ServiceZoneFixtures.any.fulfillmentSetId,
              [ServiceZoneFixtures.any.id],
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ServiceZoneNotFoundError', () => {
          expect(ServiceZoneNotFoundError.is(thrown)).toBe(true);
        });
      });
    });

    describe('having a malformed service zone id', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
              ServiceZoneFixtures.any.fulfillmentSetId,
              ['not-a-uuid'],
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a ServiceZoneNotFoundError', () => {
          expect(ServiceZoneNotFoundError.is(thrown)).toBe(true);
        });

        it('should not call serviceZonePersistenceOutputPort.findMany()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.findMany,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
