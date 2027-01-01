import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { type StockLocationAddress } from '@pimiento/backend-fulfillment-grpc';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { createStockLocations } from './createStockLocations.js';

const ADDRESS_FIXTURE: StockLocationAddress = {
  address1: 'Muelle de Uribitarte 1',
  countryCode: 'ES',
  provinceCode: 'BI',
};

describe(createStockLocations, () => {
  describe('when called', () => {
    let createManyMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      createManyMock = GrpcUnaryMethodFixtures.withResponses({
        stockLocations: [
          { id: 'lisbon-id', name: 'Lisbon shop' },
          { id: 'bilbao-id', name: 'Bilbao warehouse' },
        ],
      });

      result = await createStockLocations(
        {
          stockLocation: { createMany: createManyMock },
        } as unknown as GrpcClients,
        'store-id',
        [
          { address: ADDRESS_FIXTURE, name: 'Bilbao warehouse' },
          { address: ADDRESS_FIXTURE, name: 'Lisbon shop' },
        ],
      );
    });

    it('should create the stock locations in the store', () => {
      expect(readRequests(createManyMock)).toStrictEqual([
        {
          stockLocations: [
            {
              address: ADDRESS_FIXTURE,
              name: 'Bilbao warehouse',
              storeId: 'store-id',
            },
            {
              address: ADDRESS_FIXTURE,
              name: 'Lisbon shop',
              storeId: 'store-id',
            },
          ],
        },
      ]);
    });

    it('should return the identifiers by name', () => {
      expect(result).toStrictEqual(
        new Map([
          ['Lisbon shop', 'lisbon-id'],
          ['Bilbao warehouse', 'bilbao-id'],
        ]),
      );
    });
  });
});
