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
    Pick<PriceSetManagementInputPort, 'createMany' | 'deleteMany' | 'update'>
  >;
  let priceSetGrpcService: PriceSetGrpcService;

  beforeAll(() => {
    priceSetManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      update: vitest.fn(),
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

  describe('.deleteMany', () => {
    describe('when called', () => {
      let idsFixture: string[];
      let result: unknown;

      beforeAll(async () => {
        idsFixture = ['60000000-0000-4000-8000-000000000001'];

        result = await priceSetGrpcService.deleteMany({
          request: { ids: idsFixture },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceSetManagementInputPort.deleteMany()', () => {
        expect(
          priceSetManagementInputPortMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(idsFixture);
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('.update', () => {
    describe('when called', () => {
      let priceSetFixture: PriceSet;
      let result: unknown;

      beforeAll(async () => {
        priceSetFixture = {
          createdAt: new Date('2026-12-23T00:00:00.000Z'),
          id: '60000000-0000-4000-8000-000000000001',
          updatedAt: new Date('2026-12-24T00:00:00.000Z'),
        };

        priceSetManagementInputPortMock.update.mockResolvedValueOnce(
          priceSetFixture,
        );

        result = await priceSetGrpcService.update({
          request: {
            id: priceSetFixture.id,
            prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceSetManagementInputPort.update()', () => {
        expect(
          priceSetManagementInputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith({
          id: priceSetFixture.id,
          prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
        });
      });

      it('should return the price set', () => {
        expect(result).toStrictEqual({ priceSet: priceSetFixture });
      });
    });
  });
});
