import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deletePriceRegions } from './deletePriceRegions.js';

describe(deletePriceRegions, () => {
  describe('when called', () => {
    let deleteManyMock: Mock;
    let findManyMock: Mock;

    beforeAll(async () => {
      deleteManyMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyMock = GrpcUnaryMethodFixtures.withResponses({
        priceRegions: [{ id: 'price-region-id' }],
      });

      await deletePriceRegions(
        {
          priceRegion: { deleteMany: deleteManyMock, findMany: findManyMock },
        } as unknown as GrpcClients,
        'store-id',
      );
    });

    it('should find the price regions of the store', () => {
      expect(readRequests(findManyMock)).toStrictEqual([
        { filters: { ids: [], storeIds: ['store-id'] } },
      ]);
    });

    it('should delete them', () => {
      expect(readRequests(deleteManyMock)).toStrictEqual([
        { ids: ['price-region-id'], storeId: 'store-id' },
      ]);
    });
  });
});
