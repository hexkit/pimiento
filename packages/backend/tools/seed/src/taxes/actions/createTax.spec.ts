import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import {
  TaxEffect,
  TaxPlace,
  TaxRelationKind,
  TaxRoundingLevel,
  TaxRoundingMode,
  TaxScope,
} from '@pimiento/backend-tax-grpc';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { buildTaxRules } from '../calculations/buildTaxRules.js';
import { SeedTaxRuleFixtures } from '../fixtures/SeedTaxRuleFixtures.js';
import { TaxReferencesFixtures } from '../fixtures/TaxReferencesFixtures.js';
import { createTax } from './createTax.js';

describe(createTax, () => {
  describe('when called', () => {
    let createManyTaxMock: Mock;
    let createManyTaxRuleMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      createManyTaxMock = GrpcUnaryMethodFixtures.withResponses({
        taxes: [{ id: 'tax-id', name: 'Surcharge' }],
      });
      createManyTaxRuleMock = GrpcUnaryMethodFixtures.withResponses({});

      result = await createTax(
        {
          tax: { createMany: createManyTaxMock },
          taxRule: { createMany: createManyTaxRuleMock },
        } as unknown as GrpcClients,
        'store-id',
        {
          effect: TaxEffect.TAX_EFFECT_REPORT,
          name: 'Surcharge',
          place: TaxPlace.TAX_PLACE_DESTINATION,
          relations: [
            {
              kind: TaxRelationKind.TAX_RELATION_KIND_BASE_IS,
              relatedTaxName: 'VAT',
            },
          ],
          rules: [SeedTaxRuleFixtures.withReferences],
          zoneName: 'Mainland',
        },
        TaxReferencesFixtures.any,
        new Map([['VAT', 'vat-id']]),
      );
    });

    it('should create the tax with its relations', () => {
      expect(readRequests(createManyTaxMock)).toStrictEqual([
        {
          storeId: 'store-id',
          taxes: [
            {
              effect: TaxEffect.TAX_EFFECT_REPORT,
              name: 'Surcharge',
              neverIncluded: false,
              place: TaxPlace.TAX_PLACE_DESTINATION,
              relations: [
                {
                  conditions: [],
                  kind: TaxRelationKind.TAX_RELATION_KIND_BASE_IS,
                  relatedTaxId: 'vat-id',
                },
              ],
              rounding: {
                level: TaxRoundingLevel.TAX_ROUNDING_LEVEL_ORDER,
                mode: TaxRoundingMode.TAX_ROUNDING_MODE_HALF_UP,
              },
              scope: TaxScope.TAX_SCOPE_LINE,
              taxZoneId: 'zone-id',
            },
          ],
        },
      ]);
    });

    it('should create its tax rules', () => {
      expect(readRequests(createManyTaxRuleMock)).toStrictEqual([
        {
          storeId: 'store-id',
          taxRules: buildTaxRules(
            'tax-id',
            [SeedTaxRuleFixtures.withReferences],
            TaxReferencesFixtures.any,
          ),
        },
      ]);
    });

    it('should return the identifier of the tax', () => {
      expect(result).toBe('tax-id');
    });
  });
});
