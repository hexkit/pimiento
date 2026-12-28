import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { deleteTaxSetup } from './deleteTaxSetup.js';

describe(deleteTaxSetup, () => {
  describe('when called', () => {
    let deleteManyTaxClassMock: Mock;
    let deleteManyTaxMock: Mock;
    let deleteManyTaxRequirementMock: Mock;
    let deleteManyTaxZoneMock: Mock;
    let findManyTaxClassMock: Mock;
    let findManyTaxMock: Mock;
    let findManyTaxRequirementMock: Mock;
    let findManyTaxZoneMock: Mock;

    beforeAll(async () => {
      deleteManyTaxClassMock = GrpcUnaryMethodFixtures.withResponses({});
      deleteManyTaxMock = GrpcUnaryMethodFixtures.withResponses({});
      deleteManyTaxRequirementMock = GrpcUnaryMethodFixtures.withResponses({});
      deleteManyTaxZoneMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyTaxClassMock = GrpcUnaryMethodFixtures.withResponses({
        taxClasses: [{ id: 'class-id' }],
      });
      findManyTaxMock = GrpcUnaryMethodFixtures.withResponses({
        taxes: [{ id: 'tax-id' }],
      });
      findManyTaxRequirementMock = GrpcUnaryMethodFixtures.withResponses({
        taxRequirements: [{ id: 'requirement-id' }],
      });
      findManyTaxZoneMock = GrpcUnaryMethodFixtures.withResponses({
        taxZones: [{ id: 'zone-id' }],
      });

      await deleteTaxSetup(
        {
          tax: { deleteMany: deleteManyTaxMock, findMany: findManyTaxMock },
          taxClass: {
            deleteMany: deleteManyTaxClassMock,
            findMany: findManyTaxClassMock,
          },
          taxRequirement: {
            deleteMany: deleteManyTaxRequirementMock,
            findMany: findManyTaxRequirementMock,
          },
          taxZone: {
            deleteMany: deleteManyTaxZoneMock,
            findMany: findManyTaxZoneMock,
          },
        } as unknown as GrpcClients,
        'store-id',
      );
    });

    it('should find what the store has', () => {
      expect(readRequests(findManyTaxMock)).toStrictEqual([
        { filters: { ids: [], storeIds: ['store-id'], taxZoneIds: [] } },
      ]);

      for (const findManyMock of [
        findManyTaxClassMock,
        findManyTaxRequirementMock,
        findManyTaxZoneMock,
      ]) {
        expect(readRequests(findManyMock)).toStrictEqual([
          { filters: { ids: [], storeIds: ['store-id'] } },
        ]);
      }
    });

    it('should delete it', () => {
      expect(readRequests(deleteManyTaxMock)).toStrictEqual([
        { ids: ['tax-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(deleteManyTaxClassMock)).toStrictEqual([
        { ids: ['class-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(deleteManyTaxRequirementMock)).toStrictEqual([
        { ids: ['requirement-id'], storeId: 'store-id' },
      ]);
      expect(readRequests(deleteManyTaxZoneMock)).toStrictEqual([
        { ids: ['zone-id'], storeId: 'store-id' },
      ]);
    });

    it('should delete the taxes before what their tax rules name', () => {
      for (const deleteManyMock of [
        deleteManyTaxClassMock,
        deleteManyTaxRequirementMock,
        deleteManyTaxZoneMock,
      ]) {
        expect(deleteManyTaxMock).toHaveBeenCalledBefore(deleteManyMock);
      }
    });
  });
});
