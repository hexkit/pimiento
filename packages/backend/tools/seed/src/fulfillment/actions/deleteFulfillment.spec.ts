import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deleteFulfillment } from './deleteFulfillment.js';

describe(deleteFulfillment, () => {
  describe('when called', () => {
    let deleteManyFulfillmentSetMock: Mock;
    let deleteManyShippingProfileMock: Mock;
    let findManyFulfillmentSetMock: Mock;
    let findManyShippingProfileMock: Mock;

    beforeAll(async () => {
      deleteManyFulfillmentSetMock = GrpcUnaryMethodFixtures.withResponses({});
      deleteManyShippingProfileMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyFulfillmentSetMock = GrpcUnaryMethodFixtures.withResponses({
        fulfillmentSets: [{ id: 'set-id' }],
      });
      findManyShippingProfileMock = GrpcUnaryMethodFixtures.withResponses({
        shippingProfiles: [{ id: 'profile-id' }],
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
        } as unknown as GrpcClients,
        'store-id',
      );
    });

    it('should find only what the store has', () => {
      const expected: unknown[] = [
        { filters: { ids: [], storeIds: ['store-id'] } },
      ];

      expect(readRequests(findManyFulfillmentSetMock)).toStrictEqual(expected);
      expect(readRequests(findManyShippingProfileMock)).toStrictEqual(expected);
    });

    it('should delete the fulfillment sets and the shipping profiles', () => {
      expect(readRequests(deleteManyFulfillmentSetMock)).toStrictEqual([
        { ids: ['set-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(deleteManyShippingProfileMock)).toStrictEqual([
        { ids: ['profile-id'], storeId: 'store-id' },
      ]);
    });
  });
});
