import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./createTaxReferences.js'));

import {
  TaxEffect,
  TaxPlace,
  TaxRelationKind,
} from '@pimiento/backend-tax-grpc';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { TaxReferencesFixtures } from '../fixtures/TaxReferencesFixtures.js';
import { type SeedTax } from '../models/SeedTax.js';
import { type SeedTaxSetup } from '../models/SeedTaxSetup.js';
import { createTaxReferences } from './createTaxReferences.js';
import { createTaxSetup } from './createTaxSetup.js';

const VAT_FIXTURE: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_CHARGE,
  name: 'VAT',
  place: TaxPlace.TAX_PLACE_DESTINATION,
  relations: [],
  rules: [],
  zoneName: 'Mainland',
};

const TAX_SETUP_FIXTURE: SeedTaxSetup = {
  classNames: ['Books'],
  requirements: [],
  taxes: [
    VAT_FIXTURE,
    {
      ...VAT_FIXTURE,
      name: 'Surcharge',
      relations: [
        {
          kind: TaxRelationKind.TAX_RELATION_KIND_BASE_IS,
          relatedTaxName: 'VAT',
        },
      ],
    },
  ],
  zones: [],
};

describe(createTaxSetup, () => {
  describe('when called, and a tax has a relation to an earlier one', () => {
    let createManyTaxMock: Mock;
    let grpcClientsFixture: GrpcClients;
    let result: unknown;

    beforeAll(async () => {
      createManyTaxMock = GrpcUnaryMethodFixtures.withResponses(
        { taxes: [{ id: 'vat-id', name: 'VAT' }] },
        { taxes: [{ id: 'surcharge-id', name: 'Surcharge' }] },
      );
      grpcClientsFixture = {
        tax: { createMany: createManyTaxMock },
        taxRule: { createMany: GrpcUnaryMethodFixtures.withResponses({}, {}) },
      } as unknown as GrpcClients;

      vitest
        .mocked(createTaxReferences)
        .mockResolvedValueOnce(TaxReferencesFixtures.any);

      result = await createTaxSetup(
        grpcClientsFixture,
        'store-id',
        TAX_SETUP_FIXTURE,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should create what the tax rules name', () => {
      expect(createTaxReferences).toHaveBeenCalledExactlyOnceWith(
        grpcClientsFixture,
        'store-id',
        TAX_SETUP_FIXTURE,
      );
    });

    it('should return the identifiers of the tax classes by name', () => {
      expect(result).toStrictEqual(TaxReferencesFixtures.any.classIdByName);
    });

    it('should create the taxes in order, with the identifiers of the earlier ones', () => {
      expect(readRequests(createManyTaxMock)).toMatchObject([
        { taxes: [{ name: 'VAT', relations: [] }] },
        {
          taxes: [
            { name: 'Surcharge', relations: [{ relatedTaxId: 'vat-id' }] },
          ],
        },
      ]);
    });
  });
});
