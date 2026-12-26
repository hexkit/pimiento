import { beforeAll, describe, expect, it, type Mock } from 'vitest';

import { GrpcUnaryMethodFixtures } from '../../grpc/fixtures/GrpcUnaryMethodFixtures.js';
import { readRequests } from '../../grpc/fixtures/readRequests.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { SEED_CURRENCIES } from '../data/seedCurrencies.js';
import { createMissingCurrencies } from './createMissingCurrencies.js';

describe(createMissingCurrencies, () => {
  describe('when called, and some currencies are missing', () => {
    let createManyMock: Mock;
    let findManyMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      createManyMock = GrpcUnaryMethodFixtures.withResponses({});
      findManyMock = GrpcUnaryMethodFixtures.withResponses({
        currencies: [{ code: 'usd' }],
      });

      result = await createMissingCurrencies({
        currency: { createMany: createManyMock, findMany: findManyMock },
      } as unknown as GrpcClients);
    });

    it('should find the currencies by code', () => {
      expect(readRequests(findManyMock)).toStrictEqual([
        { filters: { codes: ['eur', 'gbp', 'usd'] } },
      ]);
    });

    it('should create only the missing currencies', () => {
      expect(readRequests(createManyMock)).toStrictEqual([
        {
          currencies: SEED_CURRENCIES.filter(
            ({ code }: { code: string }): boolean => code !== 'usd',
          ),
        },
      ]);
    });

    it('should return the created codes', () => {
      expect(result).toStrictEqual(['eur', 'gbp']);
    });
  });

  describe('when called, and every currency exists', () => {
    let createManyMock: Mock;
    let result: unknown;

    beforeAll(async () => {
      createManyMock = GrpcUnaryMethodFixtures.withResponses();

      result = await createMissingCurrencies({
        currency: {
          createMany: createManyMock,
          findMany: GrpcUnaryMethodFixtures.withResponses({
            currencies: SEED_CURRENCIES,
          }),
        },
      } as unknown as GrpcClients);
    });

    it('should not create currencies', () => {
      expect(createManyMock).not.toHaveBeenCalled();
    });

    it('should return no codes', () => {
      expect(result).toStrictEqual([]);
    });
  });
});
