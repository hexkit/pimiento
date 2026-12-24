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
  type Price,
  type PriceManagementInputPort,
} from '@pimiento/backend-price-application';
import { type PriceFindQuery as PriceFindQueryMessage } from '@pimiento/backend-price-currency-grpc';

import { PriceGrpcService } from './PriceGrpcService.js';

describe(PriceGrpcService, () => {
  let priceFixture: Price;
  let priceManagementInputPortMock: Mocked<
    Pick<PriceManagementInputPort, 'findMany' | 'findOne'>
  >;
  let priceGrpcService: PriceGrpcService;

  beforeAll(() => {
    priceFixture = {
      createdAt: new Date('2026-12-23T00:00:00.000Z'),
      currencyCode: 'usd',
      decimals: 2,
      id: '70000000-0000-4000-8000-000000000001',
      priceSetId: '60000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-23T00:00:00.000Z'),
      value: 1050n,
    };
    priceManagementInputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    priceGrpcService = new PriceGrpcService(
      priceManagementInputPortMock as unknown as PriceManagementInputPort,
    );
  });

  describe('.findMany', () => {
    describe.each<
      [string, PriceFindQueryMessage, readonly string[] | undefined]
    >([
      ['no filters', {}, undefined],
      ['no price set ids', { filters: { priceSetIds: [] } }, undefined],
      ['price set ids', { filters: { priceSetIds: ['id'] } }, ['id']],
    ])(
      'having %s',
      (
        _: string,
        requestFixture: PriceFindQueryMessage,
        expectedPriceSetIds: readonly string[] | undefined,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            priceManagementInputPortMock.findMany.mockResolvedValueOnce([
              priceFixture,
            ]);

            result = await priceGrpcService.findMany({
              request: requestFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceManagementInputPort.findMany()', () => {
            expect(
              priceManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith({
              filters: { priceSetIds: expectedPriceSetIds },
            });
          });

          it('should return the prices', () => {
            expect(result).toStrictEqual({ prices: [priceFixture] });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe('when called, and priceManagementInputPort.findOne() returns a price', () => {
      let result: unknown;

      beforeAll(async () => {
        priceManagementInputPortMock.findOne.mockResolvedValueOnce(
          priceFixture,
        );

        result = await priceGrpcService.findOne({
          request: { filters: { priceSetIds: [priceFixture.priceSetId] } },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceManagementInputPort.findOne()', () => {
        expect(
          priceManagementInputPortMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: { priceSetIds: [priceFixture.priceSetId] },
        });
      });

      it('should return the price', () => {
        expect(result).toStrictEqual({ price: priceFixture });
      });
    });

    describe('when called, and priceManagementInputPort.findOne() returns null', () => {
      let result: unknown;

      beforeAll(async () => {
        priceManagementInputPortMock.findOne.mockResolvedValueOnce(null);

        result = await priceGrpcService.findOne({
          request: { filters: { priceSetIds: [priceFixture.priceSetId] } },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });
});
