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
  type ShippingOption,
  type ShippingOptionManagementInputPort,
  type ShippingOptionFindQuery,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateManyShippingOptionRequest,
  type CreateShippingOption,
  type DeleteManyShippingOptionRequest,
  type UpdateShippingOptionRequest,
  type ShippingOptionFindQuery as ShippingOptionFindQueryMessage,
  type ShippingOptionPriceSet,
} from '@pimiento/backend-fulfillment-grpc';

import { ShippingOptionGrpcService } from './ShippingOptionGrpcService.js';

const SHIPPING_OPTION_FIXTURE: ShippingOption = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '30000000-0000-4000-8000-000000000001',
  name: 'Express',
  priceSetId: '70000000-0000-4000-8000-000000000001',
  serviceZoneId: '20000000-0000-4000-8000-000000000001',
  shippingProfileId: '50000000-0000-4000-8000-000000000001',
  stockLocationId: '90000000-0000-4000-8000-000000000001',
  storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
  updatedAt: new Date('2026-12-20T01:00:00.000Z'),
};

const PRICE_SET_FIXTURE: ShippingOptionPriceSet = {
  prices: [{ currencyCode: 'usd', decimals: 2, value: 1050n }],
};

const CREATE_SHIPPING_OPTION_FIXTURE: CreateShippingOption = {
  name: SHIPPING_OPTION_FIXTURE.name,
  priceSet: PRICE_SET_FIXTURE,
  serviceZoneId: SHIPPING_OPTION_FIXTURE.serviceZoneId,
  shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
};

describe(ShippingOptionGrpcService, () => {
  let shippingOptionManagementInputPortMock: Mocked<
    Pick<
      ShippingOptionManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let shippingOptionGrpcService: ShippingOptionGrpcService;

  beforeAll(() => {
    shippingOptionManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    shippingOptionGrpcService = new ShippingOptionGrpcService(
      shippingOptionManagementInputPortMock as unknown as ShippingOptionManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having shipping options', () => {
      describe('when called', () => {
        let requestFixture: CreateManyShippingOptionRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            shippingOptions: [CREATE_SHIPPING_OPTION_FIXTURE],
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          };

          shippingOptionManagementInputPortMock.createMany.mockResolvedValueOnce(
            [SHIPPING_OPTION_FIXTURE],
          );

          result = await shippingOptionGrpcService.createMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingOptionManagementInputPort.createMany()', () => {
          expect(
            shippingOptionManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith({
            shippingOptions: [CREATE_SHIPPING_OPTION_FIXTURE],
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          });
        });

        it('should return the shipping options', () => {
          expect(result).toStrictEqual({
            shippingOptions: [SHIPPING_OPTION_FIXTURE],
          });
        });
      });

      describe('when called, and a shipping option has no price set', () => {
        beforeAll(async () => {
          shippingOptionManagementInputPortMock.createMany.mockResolvedValueOnce(
            [SHIPPING_OPTION_FIXTURE],
          );

          await shippingOptionGrpcService.createMany({
            request: {
              shippingOptions: [
                {
                  name: SHIPPING_OPTION_FIXTURE.name,
                  serviceZoneId: SHIPPING_OPTION_FIXTURE.serviceZoneId,
                  shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
                },
              ],
              storeId: SHIPPING_OPTION_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should create a price set without prices', () => {
          expect(
            shippingOptionManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith({
            shippingOptions: [
              { ...CREATE_SHIPPING_OPTION_FIXTURE, priceSet: { prices: [] } },
            ],
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          shippingOptionManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await shippingOptionGrpcService.createMany({
              request: {
                shippingOptions: [CREATE_SHIPPING_OPTION_FIXTURE],
                storeId: SHIPPING_OPTION_FIXTURE.storeId,
              },
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });

  describe('.deleteMany', () => {
    describe('having ids', () => {
      describe('when called', () => {
        let requestFixture: DeleteManyShippingOptionRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            ids: [SHIPPING_OPTION_FIXTURE.id],
            shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          };

          shippingOptionManagementInputPortMock.deleteMany.mockResolvedValueOnce(
            undefined,
          );

          result = await shippingOptionGrpcService.deleteMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingOptionManagementInputPort.deleteMany()', () => {
          expect(
            shippingOptionManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [SHIPPING_OPTION_FIXTURE.id],
            shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          });
        });

        it('should return an empty response', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.findMany', () => {
    describe.each<
      [string, ShippingOptionFindQueryMessage, ShippingOptionFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        {
          filters: {
            fulfillmentSetIds: [],
            ids: [],
            serviceZoneIds: [],
            shippingProfileIds: [],
            storeIds: [],
          },
          pagination: {},
        },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            fulfillmentSetIds: ['10000000-0000-4000-8000-000000000001'],
            ids: [SHIPPING_OPTION_FIXTURE.id],
            serviceZoneIds: [SHIPPING_OPTION_FIXTURE.serviceZoneId],
            shippingProfileIds: [SHIPPING_OPTION_FIXTURE.shippingProfileId],
            storeIds: [SHIPPING_OPTION_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            fulfillmentSetIds: ['10000000-0000-4000-8000-000000000001'],
            ids: [SHIPPING_OPTION_FIXTURE.id],
            serviceZoneIds: [SHIPPING_OPTION_FIXTURE.serviceZoneId],
            shippingProfileIds: [SHIPPING_OPTION_FIXTURE.shippingProfileId],
            storeIds: [SHIPPING_OPTION_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ShippingOptionFindQueryMessage,
        expectedQuery: ShippingOptionFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            shippingOptionManagementInputPortMock.findMany.mockResolvedValueOnce(
              [SHIPPING_OPTION_FIXTURE],
            );

            result = await shippingOptionGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call shippingOptionManagementInputPort.findMany()', () => {
            expect(
              shippingOptionManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the shipping options', () => {
            expect(result).toStrictEqual({
              shippingOptions: [SHIPPING_OPTION_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a query, and shippingOptionManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          shippingOptionManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await shippingOptionGrpcService.findMany({ request: {} });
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

  describe('.findOne', () => {
    describe('having a query of a shipping option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionManagementInputPortMock.findOne.mockResolvedValueOnce(
            SHIPPING_OPTION_FIXTURE,
          );

          result = await shippingOptionGrpcService.findOne({
            request: {
              filters: {
                fulfillmentSetIds: ['10000000-0000-4000-8000-000000000001'],
                ids: [SHIPPING_OPTION_FIXTURE.id],
                serviceZoneIds: [SHIPPING_OPTION_FIXTURE.serviceZoneId],
                shippingProfileIds: [SHIPPING_OPTION_FIXTURE.shippingProfileId],
                storeIds: [SHIPPING_OPTION_FIXTURE.storeId],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingOptionManagementInputPort.findOne()', () => {
          expect(
            shippingOptionManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              fulfillmentSetIds: ['10000000-0000-4000-8000-000000000001'],
              ids: [SHIPPING_OPTION_FIXTURE.id],
              serviceZoneIds: [SHIPPING_OPTION_FIXTURE.serviceZoneId],
              shippingProfileIds: [SHIPPING_OPTION_FIXTURE.shippingProfileId],
              storeIds: [SHIPPING_OPTION_FIXTURE.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return the shipping option', () => {
          expect(result).toStrictEqual({
            shippingOption: SHIPPING_OPTION_FIXTURE,
          });
        });
      });
    });

    describe('having a query of no shipping option', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await shippingOptionGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no shipping option', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a request', () => {
      let requestFixture: UpdateShippingOptionRequest;

      beforeAll(() => {
        requestFixture = {
          id: SHIPPING_OPTION_FIXTURE.id,
          name: SHIPPING_OPTION_FIXTURE.name,
          priceSet: PRICE_SET_FIXTURE,
          serviceZoneId: SHIPPING_OPTION_FIXTURE.serviceZoneId,
          shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
          storeId: SHIPPING_OPTION_FIXTURE.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingOptionManagementInputPortMock.update.mockResolvedValueOnce(
            SHIPPING_OPTION_FIXTURE,
          );

          result = await shippingOptionGrpcService.update({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingOptionManagementInputPort.update()', () => {
          expect(
            shippingOptionManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: SHIPPING_OPTION_FIXTURE.id,
            name: SHIPPING_OPTION_FIXTURE.name,
            priceSet: PRICE_SET_FIXTURE,
            serviceZoneId: SHIPPING_OPTION_FIXTURE.serviceZoneId,
            shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          });
        });

        it('should return the shipping option', () => {
          expect(result).toStrictEqual({
            shippingOption: SHIPPING_OPTION_FIXTURE,
          });
        });
      });

      describe('when called, and only the name is set', () => {
        beforeAll(async () => {
          shippingOptionManagementInputPortMock.update.mockResolvedValueOnce(
            SHIPPING_OPTION_FIXTURE,
          );

          await shippingOptionGrpcService.update({
            request: {
              id: SHIPPING_OPTION_FIXTURE.id,
              name: 'Economy',
              shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
              storeId: SHIPPING_OPTION_FIXTURE.storeId,
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should update only the name', () => {
          expect(
            shippingOptionManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: SHIPPING_OPTION_FIXTURE.id,
            name: 'Economy',
            shippingProfileId: SHIPPING_OPTION_FIXTURE.shippingProfileId,
            storeId: SHIPPING_OPTION_FIXTURE.storeId,
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          shippingOptionManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await shippingOptionGrpcService.update({
              request: requestFixture,
            });
          } catch (error: unknown) {
            thrown = error;
          }
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should reject with the input port error', () => {
          expect(thrown).toBe(errorFixture);
        });
      });
    });
  });
});
