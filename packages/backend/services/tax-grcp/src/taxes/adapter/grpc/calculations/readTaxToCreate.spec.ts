import { beforeAll, describe, expect, it } from 'vitest';

import { type CreateTax } from '@pimiento/backend-tax-grpc';

import { TaxGrpcFixtures } from '../fixtures/TaxGrpcFixtures.js';
import { readTaxToCreate } from './readTaxToCreate.js';

describe(readTaxToCreate, () => {
  describe.each<[string, CreateTax, unknown]>([
    ['a message', TaxGrpcFixtures.createTax, TaxGrpcFixtures.taxToCreate],
  ])('having %s', (_: string, messageFixture: CreateTax, expected: unknown) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = readTaxToCreate(messageFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
