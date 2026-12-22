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
import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import { FulfillmentSearchQueryInvalidError } from '../../../searches/application/models/FulfillmentSearchQueryInvalidError.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { ServiceZoneFixtures } from '../fixtures/ServiceZoneFixtures.js';
import { ServiceZoneSearchQuery } from '../models/ServiceZoneSearchQuery.js';
import { type ServiceZonePersistenceOutputPort } from '../ports/ServiceZonePersistenceOutputPort.js';
import { type ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';
import { ServiceZoneSearchQueryHandler } from './ServiceZoneSearchQueryHandler.js';

function buildQueryFixture(nameLike: string): ServiceZoneSearchQuery {
  return new ServiceZoneSearchQuery({
    fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
    nameLike,
    page: 2,
    pageSize: 5,
    storeId: FulfillmentSetFixtures.any.storeId,
  });
}

describe(ServiceZoneSearchQueryHandler, () => {
  let serviceZonePersistenceOutputPortMock: Mocked<ServiceZonePersistenceOutputPort>;
  let serviceZoneScopeServiceMock: Mocked<ServiceZoneScopeService>;
  let serviceZoneSearchQueryHandler: ServiceZoneSearchQueryHandler;

  beforeAll(() => {
    serviceZonePersistenceOutputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      search: vitest.fn(),
    };
    serviceZoneScopeServiceMock = {
      assertFulfillmentSetsOfStore: vitest.fn(),
      assertServiceZonesOfFulfillmentSet: vitest.fn(),
    } as Partial<
      Mocked<ServiceZoneScopeService>
    > as Mocked<ServiceZoneScopeService>;

    serviceZoneSearchQueryHandler = new ServiceZoneSearchQueryHandler(
      serviceZonePersistenceOutputPortMock,
      serviceZoneScopeServiceMock,
    );
  });

  describe('.handle', () => {
    describe('having a fulfillment set of the store', () => {
      describe('when called', () => {
        let serviceZonesFixture: ServiceZone[];
        let result: unknown;

        beforeAll(async () => {
          serviceZonesFixture = [ServiceZoneFixtures.any];

          serviceZonePersistenceOutputPortMock.search.mockResolvedValueOnce(
            serviceZonesFixture,
          );

          result = await serviceZoneSearchQueryHandler.handle(
            buildQueryFixture('  Iber  '),
          );
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call serviceZoneScopeService.assertFulfillmentSetsOfStore()', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).toHaveBeenCalledExactlyOnceWith(
            FulfillmentSetFixtures.any.storeId,
            [ServiceZoneFixtures.any.fulfillmentSetId],
          );
        });

        it('should call serviceZonePersistenceOutputPort.search()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.search,
          ).toHaveBeenCalledExactlyOnceWith({
            fulfillmentSetId: ServiceZoneFixtures.any.fulfillmentSetId,
            limit: 5,
            nameLike: 'Iber',
            offset: 5,
          });
        });

        it('should return the service zones', () => {
          expect(result).toBe(serviceZonesFixture);
        });
      });
    });

    describe('having a fulfillment set of another store', () => {
      describe('when called', () => {
        let errorFixture: FulfillmentSetNotFoundError;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new FulfillmentSetNotFoundError();

          serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await serviceZoneSearchQueryHandler.handle(
              buildQueryFixture('Iber'),
            );
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the FulfillmentSetNotFoundError', () => {
          expect(thrown).toBe(errorFixture);
        });

        it('should not call serviceZonePersistenceOutputPort.search()', () => {
          expect(
            serviceZonePersistenceOutputPortMock.search,
          ).not.toHaveBeenCalled();
        });
      });
    });

    describe('having a name of fewer than 3 characters', () => {
      describe('when called', () => {
        let thrown: unknown;

        beforeAll(async () => {
          try {
            await serviceZoneSearchQueryHandler.handle(buildQueryFixture('Ib'));
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw a FulfillmentSearchQueryInvalidError', () => {
          expect(FulfillmentSearchQueryInvalidError.is(thrown)).toBe(true);
        });

        it('should not check the fulfillment set', () => {
          expect(
            serviceZoneScopeServiceMock.assertFulfillmentSetsOfStore,
          ).not.toHaveBeenCalled();
        });
      });
    });
  });
});
