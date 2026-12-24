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
  type PriceRegionCountry,
  type PriceRegionCountryManagementInputPort,
} from '@pimiento/backend-price-application';
import { type PriceRegionCountryFindQuery as PriceRegionCountryFindQueryMessage } from '@pimiento/backend-price-currency-grpc';

import { PriceRegionCountryGrpcService } from './PriceRegionCountryGrpcService.js';

describe(PriceRegionCountryGrpcService, () => {
  let priceRegionCountryFixture: PriceRegionCountry;
  let priceRegionCountryManagementInputPortMock: Mocked<
    Pick<PriceRegionCountryManagementInputPort, 'findMany' | 'findOne'>
  >;
  let priceRegionCountryGrpcService: PriceRegionCountryGrpcService;

  beforeAll(() => {
    priceRegionCountryFixture = {
      countryCode: 'ES',
      id: '90000000-0000-4000-8000-000000000001',
      regionId: '80000000-0000-4000-8000-000000000001',
    };
    priceRegionCountryManagementInputPortMock = {
      findMany: vitest.fn(),
      findOne: vitest.fn(),
    };

    priceRegionCountryGrpcService = new PriceRegionCountryGrpcService(
      priceRegionCountryManagementInputPortMock as unknown as PriceRegionCountryManagementInputPort,
    );
  });

  describe('.findMany', () => {
    describe.each<
      [
        string,
        PriceRegionCountryFindQueryMessage,
        readonly string[] | undefined,
      ]
    >([
      ['no filters', {}, undefined],
      ['no region ids', { filters: { regionIds: [] } }, undefined],
      ['region ids', { filters: { regionIds: ['id'] } }, ['id']],
    ])(
      'having %s',
      (
        _: string,
        requestFixture: PriceRegionCountryFindQueryMessage,
        expectedRegionIds: readonly string[] | undefined,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            priceRegionCountryManagementInputPortMock.findMany.mockResolvedValueOnce(
              [priceRegionCountryFixture],
            );

            result = await priceRegionCountryGrpcService.findMany({
              request: requestFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionCountryManagementInputPort.findMany()', () => {
            expect(
              priceRegionCountryManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith({
              filters: { regionIds: expectedRegionIds },
            });
          });

          it('should return the price region countries', () => {
            expect(result).toStrictEqual({
              priceRegionCountries: [priceRegionCountryFixture],
            });
          });
        });
      },
    );
  });

  describe('.findOne', () => {
    describe('when called, and priceRegionCountryManagementInputPort.findOne() returns a price region country', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionCountryManagementInputPortMock.findOne.mockResolvedValueOnce(
          priceRegionCountryFixture,
        );

        result = await priceRegionCountryGrpcService.findOne({
          request: {
            filters: { regionIds: [priceRegionCountryFixture.regionId] },
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionCountryManagementInputPort.findOne()', () => {
        expect(
          priceRegionCountryManagementInputPortMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: { regionIds: [priceRegionCountryFixture.regionId] },
        });
      });

      it('should return the price region country', () => {
        expect(result).toStrictEqual({
          priceRegionCountry: priceRegionCountryFixture,
        });
      });
    });

    describe('when called, and priceRegionCountryManagementInputPort.findOne() returns null', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionCountryManagementInputPortMock.findOne.mockResolvedValueOnce(
          null,
        );

        result = await priceRegionCountryGrpcService.findOne({
          request: {
            filters: { regionIds: [priceRegionCountryFixture.regionId] },
          },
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
