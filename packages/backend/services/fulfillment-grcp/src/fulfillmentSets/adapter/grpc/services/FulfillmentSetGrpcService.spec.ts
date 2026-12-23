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
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateManyFulfillmentSetRequest,
  type DeleteManyFulfillmentSetRequest,
  type SearchFulfillmentSetsRequest,
} from '@pimiento/backend-fulfillment-grpc';

import { FulfillmentSetGrpcService } from './FulfillmentSetGrpcService.js';

const FULFILLMENT_SET_FIXTURE: FulfillmentSet = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '30000000-0000-4000-8000-000000000001',
  name: 'Shipping',
  storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
  updatedAt: new Date('2026-12-20T01:00:00.000Z'),
};

describe(FulfillmentSetGrpcService, () => {
  let fulfillmentSetManagementInputPortMock: Mocked<
    Pick<
      FulfillmentSetManagementInputPort,
      'createMany' | 'deleteMany' | 'find'
    >
  >;
  let fulfillmentSetGrpcService: FulfillmentSetGrpcService;

  beforeAll(() => {
    fulfillmentSetManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      find: vitest.fn(),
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

  describe('.search', () => {
    describe('having a search', () => {
      let requestFixture: SearchFulfillmentSetsRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          ids: [],
          nameLike: 'Pick',
          page: 2,
          pageSize: 5,
          storeId: FULFILLMENT_SET_FIXTURE.storeId,
        };

        fulfillmentSetManagementInputPortMock.find.mockResolvedValueOnce([
          FULFILLMENT_SET_FIXTURE,
        ]);

        result = await fulfillmentSetGrpcService.search({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should find the fulfillment sets', () => {
        expect(
          fulfillmentSetManagementInputPortMock.find,
        ).toHaveBeenCalledExactlyOnceWith({
          filters: {
            ids: undefined,
            nameLike: 'Pick',
            storeIds: [FULFILLMENT_SET_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        });
      });

      it('should return the fulfillment sets', () => {
        expect(result).toStrictEqual({
          fulfillmentSets: [FULFILLMENT_SET_FIXTURE],
        });
      });
    });
  });
});
