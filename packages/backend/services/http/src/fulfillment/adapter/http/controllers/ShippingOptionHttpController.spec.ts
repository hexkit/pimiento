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
import {
  type CreateManyShippingOptionRequest,
  type CreateManyShippingOptionResponse,
  type DeleteManyShippingOptionRequest,
  type DeleteManyShippingOptionResponse,
  type FindManyShippingOptionResponse,
  type FindOneShippingProfileResponse,
  type ShippingOptionFindQuery,
  type ShippingOptionServiceClient,
  type ShippingProfileFindQuery,
  type ShippingProfileServiceClient,
  type UpdateShippingOptionRequest,
  type UpdateShippingOptionResponse,
} from '@pimiento/backend-fulfillment-grpc';
import { type GrpcUnaryMethod } from '@pimiento/backend-grpc';
import {
  type FindManyPriceResponse,
  type PriceFindQuery,
  type PriceServiceClient,
} from '@pimiento/backend-price-currency-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { PriceFixtures } from '../../../../prices/adapter/http/fixtures/PriceFixtures.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { FulfillmentFixtures } from '../fixtures/FulfillmentFixtures.js';
import { type ShippingOptionSearchParameters } from '../models/ShippingOptionSearchParameters.js';
import { ShippingOptionHttpController } from './ShippingOptionHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PriceServiceClientMock {
  findMany: Mock<GrpcUnaryMethod<PriceFindQuery, FindManyPriceResponse>>;
}

interface ShippingOptionServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyShippingOptionRequest,
      CreateManyShippingOptionResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyShippingOptionRequest,
      DeleteManyShippingOptionResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<ShippingOptionFindQuery, FindManyShippingOptionResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateShippingOptionRequest, UpdateShippingOptionResponse>
  >;
}

interface ShippingProfileServiceClientMock {
  findOne: Mock<
    GrpcUnaryMethod<ShippingProfileFindQuery, FindOneShippingProfileResponse>
  >;
}

interface ExpectedSearch {
  ids: string[];
  page: number;
  pageSize: number;
}

describe(ShippingOptionHttpController, () => {
  let priceServiceClientMock: PriceServiceClientMock;
  let shippingOptionServiceClientMock: ShippingOptionServiceClientMock;
  let shippingProfileServiceClientMock: ShippingProfileServiceClientMock;
  let shippingOptionHttpController: ShippingOptionHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    priceServiceClientMock = { findMany: vitest.fn() };
    shippingOptionServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };
    shippingProfileServiceClientMock = { findOne: vitest.fn() };

    shippingOptionHttpController = new ShippingOptionHttpController(
      priceServiceClientMock as unknown as PriceServiceClient,
      shippingOptionServiceClientMock as unknown as ShippingOptionServiceClient,
      shippingProfileServiceClientMock as unknown as ShippingProfileServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createShippingOption', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingOptions: [FulfillmentFixtures.anyShippingOption],
          }),
        );

        result = await shippingOptionHttpController.createShippingOption(
          FulfillmentFixtures.anyShippingOption.storeId,
          FulfillmentFixtures.anyShippingOption.shippingProfileId,
          FulfillmentFixtures.anyShippingOptionCreation,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingOptionServiceClient.createMany() with the deadline', () => {
        expect(
          shippingOptionServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            shippingOptions: [
              {
                name: FulfillmentFixtures.anyShippingOption.name,
                priceSet: {
                  prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
                },
                serviceZoneId:
                  FulfillmentFixtures.anyShippingOption.serviceZoneId,
                shippingProfileId:
                  FulfillmentFixtures.anyShippingOption.shippingProfileId,
              },
            ],
            storeId: FulfillmentFixtures.anyShippingOption.storeId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should not read the prices back', () => {
        expect(priceServiceClientMock.findMany).not.toHaveBeenCalled();
      });

      it('should return the created shipping option with its prices', () => {
        expect(result).toStrictEqual(FulfillmentFixtures.anyHttpShippingOption);
      });
    });

    describe('when called, and shippingOptionServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceServiceUnavailable;

        shippingOptionServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingOptionHttpController.createShippingOption(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
            FulfillmentFixtures.anyShippingOptionCreation,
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

  describe('.deleteShippingOption', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await shippingOptionHttpController.deleteShippingOption(
          FulfillmentFixtures.anyShippingOption.storeId,
          FulfillmentFixtures.anyShippingOption.shippingProfileId,
          FulfillmentFixtures.anyShippingOption.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingOptionServiceClient.deleteMany() with the deadline', () => {
        expect(
          shippingOptionServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [FulfillmentFixtures.anyShippingOption.id],
            shippingProfileId:
              FulfillmentFixtures.anyShippingOption.shippingProfileId,
            storeId: FulfillmentFixtures.anyShippingOption.storeId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and shippingOptionServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withShippingOptionNotFound;

        shippingOptionServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingOptionHttpController.deleteShippingOption(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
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

  describe('.searchShippingOptions', () => {
    describe.each<[string, ShippingOptionSearchParameters, ExpectedSearch]>([
      ['no parameters', {}, { ids: [], page: 1, pageSize: 10 }],
      [
        'two ids',
        { ids: ['a', 'b'] },
        { ids: ['a', 'b'], page: 1, pageSize: 10 },
      ],
      [
        'a page and a page size',
        { page: 3, pageSize: 50 },
        { ids: [], page: 3, pageSize: 50 },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: ShippingOptionSearchParameters,
        expected: ExpectedSearch,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            shippingOptionServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                shippingOptions: [FulfillmentFixtures.anyShippingOption],
              }),
            );

            priceServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ prices: [PriceFixtures.anyPrice] }),
            );

            result = await shippingOptionHttpController.searchShippingOptions(
              FulfillmentFixtures.anyShippingOption.storeId,
              FulfillmentFixtures.anyShippingOption.shippingProfileId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call shippingOptionServiceClient.findMany() with the deadline', () => {
            expect(
              shippingOptionServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  fulfillmentSetIds: [],
                  ids: expected.ids,
                  serviceZoneIds: [],
                  shippingProfileIds: [
                    FulfillmentFixtures.anyShippingOption.shippingProfileId,
                  ],
                  storeIds: [FulfillmentFixtures.anyShippingOption.storeId],
                },
                pagination: {
                  page: expected.page,
                  pageSize: expected.pageSize,
                },
              },
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should call priceServiceClient.findMany() with the price sets', () => {
            expect(
              priceServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              {
                filters: {
                  priceSetIds: [
                    FulfillmentFixtures.anyShippingOption.priceSetId,
                  ],
                },
              },
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the ShippingOptionPage', () => {
            expect(result).toStrictEqual({
              items: [FulfillmentFixtures.anyHttpShippingOption],
              page: expected.page,
              pageSize: expected.pageSize,
            });
          });
        });
      },
    );

    describe('when called, and two shipping options have their own prices', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingOptions: [
              FulfillmentFixtures.anyShippingOption,
              {
                ...FulfillmentFixtures.anyShippingOption,
                priceSetId: '4f8b2d6a-1c3e-4b7d-8e2f-0a4c6d8e2f3b',
              },
            ],
          }),
        );

        priceServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            prices: [
              PriceFixtures.anyPrice,
              {
                ...PriceFixtures.anyPrice,
                priceSetId: '4f8b2d6a-1c3e-4b7d-8e2f-0a4c6d8e2f3b',
                value: 700n,
              },
            ],
          }),
        );

        result = await shippingOptionHttpController.searchShippingOptions(
          FulfillmentFixtures.anyShippingOption.storeId,
          FulfillmentFixtures.anyShippingOption.shippingProfileId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return each shipping option with its own prices', () => {
        expect(result).toStrictEqual({
          items: [
            FulfillmentFixtures.anyHttpShippingOption,
            {
              ...FulfillmentFixtures.anyHttpShippingOption,
              priceSet: {
                id: '4f8b2d6a-1c3e-4b7d-8e2f-0a4c6d8e2f3b',
                prices: [{ currencyCode: 'usd', decimals: 2, value: 700 }],
              },
            },
          ],
          page: 1,
          pageSize: 10,
        });
      });
    });

    describe('when called, and the shipping profile has no shipping options', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ shippingOptions: [] }),
        );

        shippingProfileServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingProfile: FulfillmentFixtures.anyShippingProfile,
          }),
        );

        result = await shippingOptionHttpController.searchShippingOptions(
          FulfillmentFixtures.anyShippingOption.storeId,
          FulfillmentFixtures.anyShippingOption.shippingProfileId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingProfileServiceClient.findOne() with the deadline', () => {
        expect(
          shippingProfileServiceClientMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              ids: [FulfillmentFixtures.anyShippingOption.shippingProfileId],
              storeIds: [FulfillmentFixtures.anyShippingOption.storeId],
            },
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should not call priceServiceClient.findMany()', () => {
        expect(priceServiceClientMock.findMany).not.toHaveBeenCalled();
      });

      it('should return a page without items', () => {
        expect(result).toStrictEqual({ items: [], page: 1, pageSize: 10 });
      });
    });

    describe('when called, and the shipping profile does not exist', () => {
      let thrown: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ shippingOptions: [] }),
        );

        shippingProfileServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await shippingOptionHttpController.searchShippingOptions(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
            {},
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a shipping-profile-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(
          new ProblemError('shipping-profile-not-found'),
        );
      });
    });

    describe('when called, and shippingOptionServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidFulfillmentQuery;

        shippingOptionServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingOptionHttpController.searchShippingOptions(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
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

    describe('when called, and priceServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceDatabaseUnavailable;

        shippingOptionServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingOptions: [FulfillmentFixtures.anyShippingOption],
          }),
        );

        priceServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingOptionHttpController.searchShippingOptions(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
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

  describe('.updateShippingOption', () => {
    describe('when called with only a name', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingOption: FulfillmentFixtures.anyShippingOption,
          }),
        );

        priceServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ prices: [PriceFixtures.anyPrice] }),
        );

        result = await shippingOptionHttpController.updateShippingOption(
          FulfillmentFixtures.anyShippingOption.storeId,
          FulfillmentFixtures.anyShippingOption.shippingProfileId,
          FulfillmentFixtures.anyShippingOption.id,
          { name: FulfillmentFixtures.anyShippingOption.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingOptionServiceClient.update() without a price set', () => {
        expect(
          shippingOptionServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            id: FulfillmentFixtures.anyShippingOption.id,
            name: FulfillmentFixtures.anyShippingOption.name,
            shippingProfileId:
              FulfillmentFixtures.anyShippingOption.shippingProfileId,
            storeId: FulfillmentFixtures.anyShippingOption.storeId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should call priceServiceClient.findMany() with the price set', () => {
        expect(priceServiceClientMock.findMany).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              priceSetIds: [FulfillmentFixtures.anyShippingOption.priceSetId],
            },
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the shipping option with its prices', () => {
        expect(result).toStrictEqual(FulfillmentFixtures.anyHttpShippingOption);
      });
    });

    describe('when called with every field', () => {
      let result: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            shippingOption: FulfillmentFixtures.anyShippingOption,
          }),
        );

        priceServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ prices: [PriceFixtures.anyPrice] }),
        );

        result = await shippingOptionHttpController.updateShippingOption(
          FulfillmentFixtures.anyShippingOption.storeId,
          FulfillmentFixtures.anyShippingOption.shippingProfileId,
          FulfillmentFixtures.anyShippingOption.id,
          FulfillmentFixtures.anyShippingOptionCreation,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call shippingOptionServiceClient.update() with the price set', () => {
        expect(
          shippingOptionServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            id: FulfillmentFixtures.anyShippingOption.id,
            name: FulfillmentFixtures.anyShippingOption.name,
            priceSet: {
              prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
            },
            serviceZoneId: FulfillmentFixtures.anyShippingOption.serviceZoneId,
            shippingProfileId:
              FulfillmentFixtures.anyShippingOption.shippingProfileId,
            storeId: FulfillmentFixtures.anyShippingOption.storeId,
          },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the shipping option with its prices', () => {
        expect(result).toStrictEqual(FulfillmentFixtures.anyHttpShippingOption);
      });
    });

    describe('when called, and shippingOptionServiceClient.update() answers no shipping option', () => {
      let thrown: unknown;

      beforeAll(async () => {
        shippingOptionServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await shippingOptionHttpController.updateShippingOption(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
            FulfillmentFixtures.anyShippingOption.id,
            FulfillmentFixtures.anyShippingOptionCreation,
          );
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw an Error', () => {
        expect(thrown).toStrictEqual(
          new Error(
            'The shipping option service answered without a shipping option',
          ),
        );
      });
    });

    describe('when called, and shippingOptionServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withShippingOptionNotFound;

        shippingOptionServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await shippingOptionHttpController.updateShippingOption(
            FulfillmentFixtures.anyShippingOption.storeId,
            FulfillmentFixtures.anyShippingOption.shippingProfileId,
            'not-a-uuid',
            FulfillmentFixtures.anyShippingOptionCreation,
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
