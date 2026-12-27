import { beforeAll, describe, expect, it } from 'vitest';

import { type CreateTaxZone } from '@pimiento/backend-tax-grpc';

import { TaxZoneGrpcFixtures } from '../fixtures/TaxZoneGrpcFixtures.js';
import { readTaxZoneToCreate } from './readTaxZoneToCreate.js';

describe(readTaxZoneToCreate, () => {
  describe.each<[string, CreateTaxZone, unknown]>([
    [
      'a message',
      TaxZoneGrpcFixtures.createTaxZone,
      TaxZoneGrpcFixtures.taxZoneToCreate,
    ],
  ])(
    'having %s',
    (_: string, messageFixture: CreateTaxZone, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxZoneToCreate(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
