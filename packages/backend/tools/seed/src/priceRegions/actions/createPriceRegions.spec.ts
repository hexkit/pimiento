import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { createPriceRegions } from './createPriceRegions.js';

describe(createPriceRegions, () => {
  describe('when called', () => {
    let createManyMock: Mock;

    beforeAll(async () => {
      createManyMock = GrpcUnaryMethodFixtures.withResponses({});

      await createPriceRegions(
        {
          priceRegion: { createMany: createManyMock },
        } as unknown as GrpcClients,
        'store-id',
        [
          {
            countryCodes: ['ES', 'PT'],
            currencyCode: 'eur',
            name: 'Iberia',
            pricesIncludeTax: true,
          },
        ],
      );
    });

    it('should create the price regions in the store', () => {
      expect(readRequests(createManyMock)).toStrictEqual([
        {
          priceRegions: [
            {
              countryCodes: ['ES', 'PT'],
              currencyCode: 'eur',
              name: 'Iberia',
              pricesIncludeTax: true,
              storeId: 'store-id',
            },
          ],
        },
      ]);
    });
  });
});
