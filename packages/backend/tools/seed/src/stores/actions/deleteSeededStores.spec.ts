import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../fulfillment/actions/deleteFulfillment.js'));
vitest.mock(import('../../priceRegions/actions/deletePriceRegions.js'));
vitest.mock(import('../../products/actions/deleteCatalog.js'));
vitest.mock(import('../../taxes/actions/deleteTaxSetup.js'));

import { deleteFulfillment } from '../../fulfillment/actions/deleteFulfillment.js';
import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deletePriceRegions } from '../../priceRegions/actions/deletePriceRegions.js';
import { deleteCatalog } from '../../products/actions/deleteCatalog.js';
import { deleteTaxSetup } from '../../taxes/actions/deleteTaxSetup.js';
import { deleteSeededStores } from './deleteSeededStores.js';

describe(deleteSeededStores, () => {
  describe('when called, and a found store is not seeded', () => {
    let deleteMock: Mock;
    let findManyMock: Mock;
    let grpcClientsFixture: GrpcClients;
    let result: unknown;

    beforeAll(async () => {
      deleteMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyMock = GrpcUnaryMethodFixtures.withResponses({
        stores: [
          { id: 'other-id', name: '[seed] catalog' },
          { id: 'seeded-id', name: 'Harbor & Pine [seed]' },
        ],
      });
      grpcClientsFixture = {
        store: { delete: deleteMock, findMany: findManyMock },
      } as unknown as GrpcClients;

      result = await deleteSeededStores(grpcClientsFixture);
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should find stores by the seed mark', () => {
      expect(readRequests(findManyMock)).toStrictEqual([
        { filters: { ids: [], nameLike: '[seed]' } },
      ]);
    });

    it('should delete what the seeded store has', () => {
      expect(deleteCatalog).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'seeded-id',
      );
      expect(deleteFulfillment).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'seeded-id',
      );
      expect(deletePriceRegions).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'seeded-id',
      );
      expect(deleteTaxSetup).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'seeded-id',
      );
    });

    it('should delete only the seeded store, last', () => {
      expect(readRequests(deleteMock)).toStrictEqual([{ id: 'seeded-id' }]);
      expect(deleteMock).toHaveBeenCalledAfter(vitest.mocked(deleteCatalog));
      expect(deleteMock).toHaveBeenCalledAfter(
        vitest.mocked(deleteFulfillment),
      );
      expect(deleteMock).toHaveBeenCalledAfter(
        vitest.mocked(deletePriceRegions),
      );
      expect(deleteMock).toHaveBeenCalledAfter(vitest.mocked(deleteTaxSetup));
    });

    it('should return how many stores it deleted', () => {
      expect(result).toBe(1);
    });
  });
});
