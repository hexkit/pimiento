import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mocked,
  vitest,
} from 'vitest';

import {
  type PriceSet,
  type PriceSetManagementInputPort,
} from '@pimiento/backend-price-application';

import { PriceSetGrpcService } from './PriceSetGrpcService.js';

describe(PriceSetGrpcService, () => {
  let priceSetManagementInputPortMock: Mocked<
    Pick<PriceSetManagementInputPort, 'createMany'>
  >;
  let priceSetGrpcService: PriceSetGrpcService;

  beforeAll(() => {
    priceSetManagementInputPortMock = {
      createMany: vitest.fn(),
    };

    priceSetGrpcService = new PriceSetGrpcService(
      priceSetManagementInputPortMock as unknown as PriceSetManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having price sets with prices', () => {
      describe('when called', () => {
        let priceSetFixture: PriceSet;
        let result: unknown;

        beforeAll(async () => {
          priceSetFixture = {
            createdAt: new Date('2026-12-23T00:00:00.000Z'),
            id: '60000000-0000-4000-8000-000000000001',
            updatedAt: new Date('2026-12-23T00:00:00.000Z'),
          };

          priceSetManagementInputPortMock.createMany.mockResolvedValueOnce([
            priceSetFixture,
          ]);

          result = await priceSetGrpcService.createMany({
            request: {
              priceSets: [
                {
                  prices: [
                    { currencyCode: 'usd', decimals: 2, value: 1050n },
                    { currencyCode: 'eur', decimals: 2, value: 950n },
                  ],
                },
              ],
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call priceSetManagementInputPort.createMany()', () => {
          expect(
            priceSetManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              prices: [
                { currencyCode: 'usd', decimals: 2, value: 1050n },
                { currencyCode: 'eur', decimals: 2, value: 950n },
              ],
            },
          ]);
        });

        it('should return the price sets', () => {
          expect(result).toStrictEqual({ priceSets: [priceSetFixture] });
        });
      });

      describe('when called, and priceSetManagementInputPort.createMany() rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('createMany rejected');

          priceSetManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await priceSetGrpcService.createMany({
              request: { priceSets: [{ prices: [] }] },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should throw the rejection', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
