import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { buildCountryGeoZones } from '../calculations/buildCountryGeoZones.js';
import { createFulfillmentSet } from './createFulfillmentSet.js';

describe(createFulfillmentSet, () => {
  describe('when called', () => {
    let createManyFulfillmentSetMock: Mock;
    let createManyServiceZoneMock: Mock;
    let createManyShippingOptionMock: Mock;

    beforeAll(async () => {
      createManyFulfillmentSetMock = GrpcUnaryMethodFixtures.withResponses({
        fulfillmentSets: [{ id: 'set-id', name: 'Warehouse' }],
      });
      createManyServiceZoneMock = GrpcUnaryMethodFixtures.withResponses({
        serviceZones: [{ id: 'zone-id', name: 'Iberia' }],
      });
      createManyShippingOptionMock = GrpcUnaryMethodFixtures.withResponses({});

      await createFulfillmentSet(
        {
          fulfillmentSet: { createMany: createManyFulfillmentSetMock },
          serviceZone: { createMany: createManyServiceZoneMock },
          shippingOption: { createMany: createManyShippingOptionMock },
        } as unknown as GrpcClients,
        'store-id',
        {
          name: 'Warehouse',
          serviceZones: [
            {
              geoZones: buildCountryGeoZones(['ES']),
              name: 'Iberia',
              shippingOptions: [
                {
                  centsByCurrency: { eur: 495n, gbp: 430n, usd: 550n },
                  name: 'Standard',
                  shippingProfileName: 'Parcels',
                },
              ],
            },
          ],
          stockLocationName: 'Bilbao warehouse',
        },
        new Map([['Parcels', 'profile-id']]),
        new Map([['Bilbao warehouse', 'stock-location-id']]),
      );
    });

    it('should create the fulfillment set with its stock location', () => {
      expect(readRequests(createManyFulfillmentSetMock)).toStrictEqual([
        {
          fulfillmentSets: [
            {
              name: 'Warehouse',
              stockLocationId: 'stock-location-id',
              storeId: 'store-id',
            },
          ],
        },
      ]);
    });

    it('should create its service zones', () => {
      expect(readRequests(createManyServiceZoneMock)).toStrictEqual([
        {
          serviceZones: [
            {
              fulfillmentSetId: 'set-id',
              geoZones: buildCountryGeoZones(['ES']),
              name: 'Iberia',
            },
          ],
          storeId: 'store-id',
        },
      ]);
    });

    it('should create the shipping options of the zones', () => {
      expect(readRequests(createManyShippingOptionMock)).toStrictEqual([
        {
          shippingOptions: [
            {
              name: 'Standard',
              priceSet: {
                prices: [
                  { currencyCode: 'eur', decimals: 2, value: 495n },
                  { currencyCode: 'gbp', decimals: 2, value: 430n },
                  { currencyCode: 'usd', decimals: 2, value: 550n },
                ],
              },
              serviceZoneId: 'zone-id',
              shippingProfileId: 'profile-id',
            },
          ],
          storeId: 'store-id',
        },
      ]);
    });
  });
});
