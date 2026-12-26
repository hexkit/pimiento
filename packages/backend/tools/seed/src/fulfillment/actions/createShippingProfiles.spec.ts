import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { createShippingProfiles } from './createShippingProfiles.js';

describe(createShippingProfiles, () => {
  describe('when called', () => {
    let createManyMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      createManyMock = GrpcUnaryMethodFixtures.withResponses({
        shippingProfiles: [
          { id: 'fragile-id', name: 'Fragile' },
          { id: 'flat-id', name: 'Flat mail' },
        ],
      });

      result = await createShippingProfiles(
        {
          shippingProfile: { createMany: createManyMock },
        } as unknown as GrpcClients,
        'store-id',
        ['Flat mail', 'Fragile'],
      );
    });

    it('should create the shipping profiles in the store', () => {
      expect(readRequests(createManyMock)).toStrictEqual([
        {
          shippingProfiles: [
            { name: 'Flat mail', storeId: 'store-id' },
            { name: 'Fragile', storeId: 'store-id' },
          ],
        },
      ]);
    });

    it('should return the identifiers by name', () => {
      expect(result).toStrictEqual(
        new Map([
          ['Fragile', 'fragile-id'],
          ['Flat mail', 'flat-id'],
        ]),
      );
    });
  });
});
