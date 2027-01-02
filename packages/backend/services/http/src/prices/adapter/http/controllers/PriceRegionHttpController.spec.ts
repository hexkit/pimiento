import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { Metadata, type ServiceError } from '@grpc/grpc-js';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import { type PriceRegionPage } from '@pimiento/backend-http';
import {
  type CreateManyPriceRegionRequest,
  type CreateManyPriceRegionResponse,
  type DeleteManyPriceRegionRequest,
  type DeleteManyPriceRegionResponse,
  type FindManyPriceRegionCountryResponse,
  type FindManyPriceRegionResponse,
  type PriceRegionCountryFindQuery,
  type PriceRegionCountryServiceClient,
  type PriceRegionFindQuery,
  type PriceRegionServiceClient,
  type UpdatePriceRegionRequest,
  type UpdatePriceRegionResponse,
} from '@pimiento/backend-price-currency-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { type PriceRegionSearchParameters } from '../models/PriceRegionSearchParameters.js';
import { PriceRegionHttpController } from './PriceRegionHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedPriceRegionFindQuery {
  filters: {
    ids: string[];
    storeIds: string[];
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface PriceRegionCountryServiceClientMock {
  findMany: Mock<
    GrpcUnaryMethod<
      PriceRegionCountryFindQuery,
      FindManyPriceRegionCountryResponse
    >
  >;
}

interface PriceRegionServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyPriceRegionRequest, CreateManyPriceRegionResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyPriceRegionRequest, DeleteManyPriceRegionResponse>
  >;
  findMany: Mock<
    GrpcUnaryMethod<PriceRegionFindQuery, FindManyPriceRegionResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdatePriceRegionRequest, UpdatePriceRegionResponse>
  >;
}

describe(PriceRegionHttpController, () => {
  let priceRegionCountryServiceClientMock: PriceRegionCountryServiceClientMock;
  let priceRegionServiceClientMock: PriceRegionServiceClientMock;
  let priceRegionHttpController: PriceRegionHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    priceRegionCountryServiceClientMock = { findMany: vitest.fn() };
    priceRegionServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    priceRegionHttpController = new PriceRegionHttpController(
      priceRegionCountryServiceClientMock as unknown as PriceRegionCountryServiceClient,
      priceRegionServiceClientMock as unknown as PriceRegionServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createPriceRegion', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegions: [PriceFixtures.anyPriceRegion],
          }),
        );

        result = await priceRegionHttpController.createPriceRegion(
          PriceFixtures.anyPriceRegion.storeId,
          {
            countryCodes: ['ES', 'FR'],
            currencyCode: 'eur',
            name: 'Eurozone',
            pricesIncludeTax: true,
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionServiceClient.createMany() with the deadline', () => {
        expect(
          priceRegionServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            priceRegions: [
              {
                countryCodes: ['ES', 'FR'],
                currencyCode: 'eur',
                name: 'Eurozone',
                pricesIncludeTax: true,
                storeId: PriceFixtures.anyPriceRegion.storeId,
              },
            ],
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should not read the countries back', () => {
        expect(
          priceRegionCountryServiceClientMock.findMany,
        ).not.toHaveBeenCalled();
      });

      it('should return the created price region with its countries', () => {
        expect(result).toStrictEqual(PriceFixtures.anyHttpPriceRegion);
      });
    });

    describe('when called, and priceRegionServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceStoreNotFound;

        priceRegionServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await priceRegionHttpController.createPriceRegion(
            PriceFixtures.anyPriceRegion.storeId,
            {
              countryCodes: ['ES', 'FR'],
              currencyCode: 'eur',
              name: 'Eurozone',
              pricesIncludeTax: true,
            },
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.deletePriceRegion', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await priceRegionHttpController.deletePriceRegion(
          PriceFixtures.anyPriceRegion.storeId,
          PriceFixtures.anyPriceRegion.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionServiceClient.deleteMany() with the deadline', () => {
        expect(
          priceRegionServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [PriceFixtures.anyPriceRegion.id],
            storeId: PriceFixtures.anyPriceRegion.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and priceRegionServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceRegionNotFound;

        priceRegionServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await priceRegionHttpController.deletePriceRegion(
            PriceFixtures.anyPriceRegion.storeId,
            'not-a-uuid',
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.searchPriceRegions', () => {
    describe.each<
      [string, PriceRegionSearchParameters, PaginatedPriceRegionFindQuery]
    >([
      [
        'no parameters',
        {},
        {
          filters: {
            ids: [],
            storeIds: [PriceFixtures.anyPriceRegion.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'two ids',
        { ids: ['a', 'b'] },
        {
          filters: {
            ids: ['a', 'b'],
            storeIds: [PriceFixtures.anyPriceRegion.storeId],
          },
          pagination: { page: 1, pageSize: 10 },
        },
      ],
      [
        'a page and a page size',
        { page: 3, pageSize: 50 },
        {
          filters: {
            ids: [],
            storeIds: [PriceFixtures.anyPriceRegion.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: PriceRegionSearchParameters,
        expectedRequest: PaginatedPriceRegionFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            priceRegionServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                priceRegions: [PriceFixtures.anyPriceRegion],
              }),
            );

            priceRegionCountryServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                priceRegionCountries: PriceFixtures.anyPriceRegionCountries,
              }),
            );

            result = await priceRegionHttpController.searchPriceRegions(
              PriceFixtures.anyPriceRegion.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call priceRegionServiceClient.findMany() with the deadline', () => {
            expect(
              priceRegionServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should call priceRegionCountryServiceClient.findMany() with the price region identifier', () => {
            expect(
              priceRegionCountryServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  countryCodes: [],
                  regionIds: [PriceFixtures.anyPriceRegion.id],
                  storeIds: [],
                },
              },
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the PriceRegionPage', () => {
            const expected: PriceRegionPage = {
              items: [PriceFixtures.anyHttpPriceRegion],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and priceRegionServiceClient.findMany() returns no price regions', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ priceRegions: [] }),
        );

        result = await priceRegionHttpController.searchPriceRegions(
          PriceFixtures.anyPriceRegion.storeId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should not call priceRegionCountryServiceClient.findMany()', () => {
        expect(
          priceRegionCountryServiceClientMock.findMany,
        ).not.toHaveBeenCalled();
      });

      it('should return an empty page', () => {
        expect(result).toStrictEqual({ items: [], page: 1, pageSize: 10 });
      });
    });

    describe('when called, and priceRegionServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceDatabaseUnavailable;

        priceRegionServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await priceRegionHttpController.searchPriceRegions(
            PriceFixtures.anyPriceRegion.storeId,
            {},
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });

  describe('.updatePriceRegion', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        priceRegionServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegion: PriceFixtures.anyPriceRegion,
          }),
        );

        priceRegionCountryServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegionCountries: PriceFixtures.anyPriceRegionCountries,
          }),
        );

        result = await priceRegionHttpController.updatePriceRegion(
          PriceFixtures.anyPriceRegion.storeId,
          PriceFixtures.anyPriceRegion.id,
          {
            countryCodes: ['ES', 'FR'],
            currencyCode: 'eur',
            name: 'Eurozone',
            pricesIncludeTax: true,
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call priceRegionServiceClient.update() with the deadline', () => {
        expect(
          priceRegionServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            countryCodes: { values: ['ES', 'FR'] },
            currencyCode: 'eur',
            id: PriceFixtures.anyPriceRegion.id,
            name: 'Eurozone',
            pricesIncludeTax: true,
            storeId: PriceFixtures.anyPriceRegion.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should call priceRegionCountryServiceClient.findMany() with the price region identifier', () => {
        expect(
          priceRegionCountryServiceClientMock.findMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              countryCodes: [],
              regionIds: [PriceFixtures.anyPriceRegion.id],
              storeIds: [],
            },
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the updated price region with its countries', () => {
        expect(result).toStrictEqual(PriceFixtures.anyHttpPriceRegion);
      });
    });

    describe('when called, and only the currency code is sent', () => {
      beforeAll(async () => {
        priceRegionServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({ priceRegion: PriceFixtures.anyPriceRegion }),
        );
        priceRegionCountryServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            priceRegionCountries: PriceFixtures.anyPriceRegionCountries,
          }),
        );

        await priceRegionHttpController.updatePriceRegion(
          PriceFixtures.anyPriceRegion.storeId,
          PriceFixtures.anyPriceRegion.id,
          { currencyCode: 'eur' },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should leave the countries unset', () => {
        expect(
          priceRegionServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            countryCodes: undefined,
            currencyCode: 'eur',
            id: PriceFixtures.anyPriceRegion.id,
            name: undefined,
            pricesIncludeTax: undefined,
            storeId: PriceFixtures.anyPriceRegion.storeId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });
    });

    describe('when called, and priceRegionServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceRegionNotFound;

        priceRegionServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await priceRegionHttpController.updatePriceRegion(
            PriceFixtures.anyPriceRegion.storeId,
            'not-a-uuid',
            {
              countryCodes: ['ES', 'FR'],
              currencyCode: 'eur',
              name: 'Eurozone',
              pricesIncludeTax: true,
            },
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should propagate the gRPC failure', () => {
        expect(thrown).toBe(errorFixture);
      });
    });
  });
});
