import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import {
  type CreateTaxRequirement,
  type CreateTaxZone,
  TaxRequirementScope,
} from '@pimiento/backend-tax-grpc';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { TaxReferencesFixtures } from '../fixtures/TaxReferencesFixtures.js';
import { createTaxReferences } from './createTaxReferences.js';

describe(createTaxReferences, () => {
  describe('when called', () => {
    let createManyTaxClassMock: Mock;
    let createManyTaxRequirementMock: Mock;
    let createManyTaxZoneMock: Mock;
    let requirementFixture: CreateTaxRequirement;
    let zoneFixture: CreateTaxZone;
    let result: unknown;

    beforeAll(async () => {
      createManyTaxClassMock = GrpcUnaryMethodFixtures.withResponses({
        taxClasses: [{ id: 'class-id', name: 'Books' }],
      });
      createManyTaxRequirementMock = GrpcUnaryMethodFixtures.withResponses({
        taxRequirements: [{ id: 'requirement-id', name: 'Valid VAT number' }],
      });
      createManyTaxZoneMock = GrpcUnaryMethodFixtures.withResponses({
        taxZones: [{ id: 'zone-id', name: 'Mainland' }],
      });
      requirementFixture = {
        name: 'Valid VAT number',
        scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
        steps: [],
      };
      zoneFixture = { areas: [], name: 'Mainland' };

      result = await createTaxReferences(
        {
          taxClass: { createMany: createManyTaxClassMock },
          taxRequirement: { createMany: createManyTaxRequirementMock },
          taxZone: { createMany: createManyTaxZoneMock },
        } as unknown as GrpcClients,
        'store-id',
        {
          classNames: ['Books'],
          requirements: [requirementFixture],
          taxes: [],
          zones: [zoneFixture],
        },
      );
    });

    it('should create the tax classes, requirements and zones in the store', () => {
      expect(readRequests(createManyTaxClassMock)).toStrictEqual([
        { storeId: 'store-id', taxClasses: [{ name: 'Books' }] },
      ]);
      expect(readRequests(createManyTaxRequirementMock)).toStrictEqual([
        { storeId: 'store-id', taxRequirements: [requirementFixture] },
      ]);
      expect(readRequests(createManyTaxZoneMock)).toStrictEqual([
        { storeId: 'store-id', taxZones: [zoneFixture] },
      ]);
    });

    it('should return their identifiers by name', () => {
      expect(result).toStrictEqual(TaxReferencesFixtures.any);
    });
  });
});
