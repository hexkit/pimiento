import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deleteFulfillment } from './deleteFulfillment.js';

describe(deleteFulfillment, () => {
  describe('when called', () => {
    let deleteManyFulfillmentSetMock: Mock;
    let deleteManyShippingProfileMock: Mock;
    let deleteManyStockLocationMock: Mock;
    let findManyFulfillmentSetMock: Mock;
    let findManyShippingProfileMock: Mock;
    let findManyStockLocationMock: Mock;

    beforeAll(async () => {
      deleteManyFulfillmentSetMock = GrpcUnaryMethodFixtures.withResponses({});
      deleteManyShippingProfileMock = GrpcUnaryMethodFixtures.withResponses({});
      deleteManyStockLocationMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyFulfillmentSetMock = GrpcUnaryMethodFixtures.withResponses({
        fulfillmentSets: [{ id: 'set-id' }],
      });
      findManyShippingProfileMock = GrpcUnaryMethodFixtures.withResponses({
        shippingProfiles: [{ id: 'profile-id' }],
      });
      findManyStockLocationMock = GrpcUnaryMethodFixtures.withResponses({
        stockLocations: [{ id: 'stock-location-id' }],
      });

      await deleteFulfillment(
        {
          fulfillmentSet: {
            deleteMany: deleteManyFulfillmentSetMock,
            findMany: findManyFulfillmentSetMock,
          },
          shippingProfile: {
            deleteMany: deleteManyShippingProfileMock,
            findMany: findManyShippingProfileMock,
          },
          stockLocation: {
            deleteMany: deleteManyStockLocationMock,
            findMany: findManyStockLocationMock,
          },
        } as unknown as GrpcClients,
        'store-id',
      );
    });

    it('should find only what the store has', () => {
      const expected: unknown[] = [
        { filters: { ids: [], storeIds: ['store-id'] } },
      ];

      expect(readRequests(findManyFulfillmentSetMock)).toStrictEqual([
        {
          filters: { ids: [], stockLocationIds: [], storeIds: ['store-id'] },
        },
      ]);
      expect(readRequests(findManyShippingProfileMock)).toStrictEqual(expected);
      expect(readRequests(findManyStockLocationMock)).toStrictEqual(expected);
    });

    it('should delete the fulfillment sets, the shipping profiles and the stock locations', () => {
      expect(readRequests(deleteManyFulfillmentSetMock)).toStrictEqual([
        { ids: ['set-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(deleteManyShippingProfileMock)).toStrictEqual([
        { ids: ['profile-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(deleteManyStockLocationMock)).toStrictEqual([
        { ids: ['stock-location-id'], storeId: 'store-id' },
      ]);
    });

    it('should delete the stock locations after the fulfillment sets that name them', () => {
      expect(deleteManyFulfillmentSetMock).toHaveBeenCalledBefore(
        deleteManyStockLocationMock,
      );
    });
  });
});
