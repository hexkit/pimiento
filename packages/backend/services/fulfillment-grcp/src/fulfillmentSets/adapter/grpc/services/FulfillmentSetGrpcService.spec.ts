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
  type FulfillmentSet,
  type FulfillmentSetManagementInputPort,
  type FulfillmentSetFindQuery,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateManyFulfillmentSetRequest,
  type DeleteManyFulfillmentSetRequest,
  type FulfillmentSetFindQuery as FulfillmentSetFindQueryMessage,
  type UpdateFulfillmentSetRequest,
} from '@pimiento/backend-fulfillment-grpc';

import { FulfillmentSetGrpcService } from './FulfillmentSetGrpcService.js';

const FULFILLMENT_SET_FIXTURE: FulfillmentSet = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '30000000-0000-4000-8000-000000000001',
  name: 'Shipping',
  stockLocationId: '60000000-0000-4000-8000-000000000001',
  storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
  updatedAt: new Date('2026-12-20T01:00:00.000Z'),
};

describe(FulfillmentSetGrpcService, () => {
  let fulfillmentSetManagementInputPortMock: Mocked<
    Pick<
      FulfillmentSetManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let fulfillmentSetGrpcService: FulfillmentSetGrpcService;

  beforeAll(() => {
    fulfillmentSetManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    fulfillmentSetGrpcService = new FulfillmentSetGrpcService(
      fulfillmentSetManagementInputPortMock as unknown as FulfillmentSetManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having fulfillment sets', () => {
      describe('when called', () => {
        let requestFixture: CreateManyFulfillmentSetRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            fulfillmentSets: [
              {
                name: FULFILLMENT_SET_FIXTURE.name,
                stockLocationId: FULFILLMENT_SET_FIXTURE.stockLocationId,
                storeId: FULFILLMENT_SET_FIXTURE.storeId,
              },
            ],
          };

          fulfillmentSetManagementInputPortMock.createMany.mockResolvedValueOnce(
            [FULFILLMENT_SET_FIXTURE],
          );

          result = await fulfillmentSetGrpcService.createMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fulfillmentSetManagementInputPort.createMany()', () => {
          expect(
            fulfillmentSetManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              name: FULFILLMENT_SET_FIXTURE.name,
              stockLocationId: FULFILLMENT_SET_FIXTURE.stockLocationId,
              storeId: FULFILLMENT_SET_FIXTURE.storeId,
            },
          ]);
        });

        it('should return the fulfillment sets', () => {
          expect(result).toStrictEqual({
            fulfillmentSets: [
              {
                createdAt: FULFILLMENT_SET_FIXTURE.createdAt,
                id: FULFILLMENT_SET_FIXTURE.id,
                name: FULFILLMENT_SET_FIXTURE.name,
                stockLocationId: FULFILLMENT_SET_FIXTURE.stockLocationId,
                storeId: FULFILLMENT_SET_FIXTURE.storeId,
                updatedAt: FULFILLMENT_SET_FIXTURE.updatedAt,
              },
            ],
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          fulfillmentSetManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await fulfillmentSetGrpcService.createMany({
              request: {
                fulfillmentSets: [
                  {
                    name: FULFILLMENT_SET_FIXTURE.name,
                    stockLocationId: FULFILLMENT_SET_FIXTURE.stockLocationId,
                    storeId: FULFILLMENT_SET_FIXTURE.storeId,
                  },
                ],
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
        let requestFixture: DeleteManyFulfillmentSetRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            ids: [FULFILLMENT_SET_FIXTURE.id],
            storeId: FULFILLMENT_SET_FIXTURE.storeId,
          };

          fulfillmentSetManagementInputPortMock.deleteMany.mockResolvedValueOnce(
            undefined,
          );

          result = await fulfillmentSetGrpcService.deleteMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fulfillmentSetManagementInputPort.deleteMany()', () => {
          expect(
            fulfillmentSetManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [FULFILLMENT_SET_FIXTURE.id],
            storeId: FULFILLMENT_SET_FIXTURE.storeId,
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
      [string, FulfillmentSetFindQueryMessage, FulfillmentSetFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        {
          filters: { ids: [], stockLocationIds: [], storeIds: [] },
          pagination: {},
        },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: [FULFILLMENT_SET_FIXTURE.id],
            nameLike: 'Pick',
            stockLocationIds: [FULFILLMENT_SET_FIXTURE.stockLocationId],
            storeIds: [FULFILLMENT_SET_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: [FULFILLMENT_SET_FIXTURE.id],
            nameLike: 'Pick',
            stockLocationIds: [FULFILLMENT_SET_FIXTURE.stockLocationId],
            storeIds: [FULFILLMENT_SET_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: FulfillmentSetFindQueryMessage,
        expectedQuery: FulfillmentSetFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            fulfillmentSetManagementInputPortMock.findMany.mockResolvedValueOnce(
              [FULFILLMENT_SET_FIXTURE],
            );

            result = await fulfillmentSetGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call fulfillmentSetManagementInputPort.findMany()', () => {
            expect(
              fulfillmentSetManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the fulfillment sets', () => {
            expect(result).toStrictEqual({
              fulfillmentSets: [FULFILLMENT_SET_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a query, and fulfillmentSetManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          fulfillmentSetManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await fulfillmentSetGrpcService.findMany({ request: {} });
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
    describe('having a query of a fulfillment set', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          fulfillmentSetManagementInputPortMock.findOne.mockResolvedValueOnce(
            FULFILLMENT_SET_FIXTURE,
          );

          result = await fulfillmentSetGrpcService.findOne({
            request: {
              filters: {
                ids: [FULFILLMENT_SET_FIXTURE.id],
                nameLike: 'Pick',
                stockLocationIds: [FULFILLMENT_SET_FIXTURE.stockLocationId],
                storeIds: [FULFILLMENT_SET_FIXTURE.storeId],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fulfillmentSetManagementInputPort.findOne()', () => {
          expect(
            fulfillmentSetManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: [FULFILLMENT_SET_FIXTURE.id],
              nameLike: 'Pick',
              stockLocationIds: [FULFILLMENT_SET_FIXTURE.stockLocationId],
              storeIds: [FULFILLMENT_SET_FIXTURE.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return the fulfillment set', () => {
          expect(result).toStrictEqual({
            fulfillmentSet: FULFILLMENT_SET_FIXTURE,
          });
        });
      });
    });

    describe('having a query of no fulfillment set', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          fulfillmentSetManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await fulfillmentSetGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no fulfillment set', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a request', () => {
      let requestFixture: UpdateFulfillmentSetRequest;

      beforeAll(() => {
        requestFixture = {
          id: FULFILLMENT_SET_FIXTURE.id,
          name: FULFILLMENT_SET_FIXTURE.name,
          stockLocationId: FULFILLMENT_SET_FIXTURE.stockLocationId,
          storeId: FULFILLMENT_SET_FIXTURE.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          fulfillmentSetManagementInputPortMock.update.mockResolvedValueOnce(
            FULFILLMENT_SET_FIXTURE,
          );

          result = await fulfillmentSetGrpcService.update({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call fulfillmentSetManagementInputPort.update()', () => {
          expect(
            fulfillmentSetManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: FULFILLMENT_SET_FIXTURE.id,
            name: FULFILLMENT_SET_FIXTURE.name,
            stockLocationId: FULFILLMENT_SET_FIXTURE.stockLocationId,
            storeId: FULFILLMENT_SET_FIXTURE.storeId,
          });
        });

        it('should return the fulfillment set', () => {
          expect(result).toStrictEqual({
            fulfillmentSet: FULFILLMENT_SET_FIXTURE,
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          fulfillmentSetManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await fulfillmentSetGrpcService.update({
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
