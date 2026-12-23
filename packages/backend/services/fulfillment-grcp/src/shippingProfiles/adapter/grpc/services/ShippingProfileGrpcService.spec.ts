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
  type ShippingProfile,
  type ShippingProfileManagementInputPort,
  type ShippingProfileFindQuery,
} from '@pimiento/backend-fulfillment-application';
import {
  type CreateManyShippingProfileRequest,
  type DeleteManyShippingProfileRequest,
  type UpdateShippingProfileRequest,
  type ShippingProfileFindQuery as ShippingProfileFindQueryMessage,
} from '@pimiento/backend-fulfillment-grpc';

import { ShippingProfileGrpcService } from './ShippingProfileGrpcService.js';

const SHIPPING_PROFILE_FIXTURE: ShippingProfile = {
  createdAt: new Date('2026-12-20T00:00:00.000Z'),
  id: '30000000-0000-4000-8000-000000000001',
  name: 'Standard',
  storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
  updatedAt: new Date('2026-12-20T01:00:00.000Z'),
};

describe(ShippingProfileGrpcService, () => {
  let shippingProfileManagementInputPortMock: Mocked<
    Pick<
      ShippingProfileManagementInputPort,
      'createMany' | 'deleteMany' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let shippingProfileGrpcService: ShippingProfileGrpcService;

  beforeAll(() => {
    shippingProfileManagementInputPortMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    shippingProfileGrpcService = new ShippingProfileGrpcService(
      shippingProfileManagementInputPortMock as unknown as ShippingProfileManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having shipping profiles', () => {
      describe('when called', () => {
        let requestFixture: CreateManyShippingProfileRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            shippingProfiles: [
              {
                name: SHIPPING_PROFILE_FIXTURE.name,
                storeId: SHIPPING_PROFILE_FIXTURE.storeId,
              },
            ],
          };

          shippingProfileManagementInputPortMock.createMany.mockResolvedValueOnce(
            [SHIPPING_PROFILE_FIXTURE],
          );

          result = await shippingProfileGrpcService.createMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfileManagementInputPort.createMany()', () => {
          expect(
            shippingProfileManagementInputPortMock.createMany,
          ).toHaveBeenCalledExactlyOnceWith([
            {
              name: SHIPPING_PROFILE_FIXTURE.name,
              storeId: SHIPPING_PROFILE_FIXTURE.storeId,
            },
          ]);
        });

        it('should return the shipping profiles', () => {
          expect(result).toStrictEqual({
            shippingProfiles: [
              {
                createdAt: SHIPPING_PROFILE_FIXTURE.createdAt,
                id: SHIPPING_PROFILE_FIXTURE.id,
                name: SHIPPING_PROFILE_FIXTURE.name,
                storeId: SHIPPING_PROFILE_FIXTURE.storeId,
                updatedAt: SHIPPING_PROFILE_FIXTURE.updatedAt,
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

          shippingProfileManagementInputPortMock.createMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await shippingProfileGrpcService.createMany({
              request: {
                shippingProfiles: [
                  {
                    name: SHIPPING_PROFILE_FIXTURE.name,
                    storeId: SHIPPING_PROFILE_FIXTURE.storeId,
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
        let requestFixture: DeleteManyShippingProfileRequest;
        let result: unknown;

        beforeAll(async () => {
          requestFixture = {
            ids: [SHIPPING_PROFILE_FIXTURE.id],
            storeId: SHIPPING_PROFILE_FIXTURE.storeId,
          };

          shippingProfileManagementInputPortMock.deleteMany.mockResolvedValueOnce(
            undefined,
          );

          result = await shippingProfileGrpcService.deleteMany({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfileManagementInputPort.deleteMany()', () => {
          expect(
            shippingProfileManagementInputPortMock.deleteMany,
          ).toHaveBeenCalledExactlyOnceWith({
            ids: [SHIPPING_PROFILE_FIXTURE.id],
            storeId: SHIPPING_PROFILE_FIXTURE.storeId,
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
      [string, ShippingProfileFindQueryMessage, ShippingProfileFindQuery]
    >([
      ['an empty query', {}, { filters: {}, pagination: undefined }],
      [
        'empty filters and an empty pagination',
        { filters: { ids: [], storeIds: [] }, pagination: {} },
        { filters: {}, pagination: { page: 1, pageSize: 10 } },
      ],
      [
        'every filter and a pagination',
        {
          filters: {
            ids: [SHIPPING_PROFILE_FIXTURE.id],
            nameLike: 'Pick',
            storeIds: [SHIPPING_PROFILE_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
        {
          filters: {
            ids: [SHIPPING_PROFILE_FIXTURE.id],
            nameLike: 'Pick',
            storeIds: [SHIPPING_PROFILE_FIXTURE.storeId],
          },
          pagination: { page: 2, pageSize: 5 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: ShippingProfileFindQueryMessage,
        expectedQuery: ShippingProfileFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            shippingProfileManagementInputPortMock.findMany.mockResolvedValueOnce(
              [SHIPPING_PROFILE_FIXTURE],
            );

            result = await shippingProfileGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call shippingProfileManagementInputPort.findMany()', () => {
            expect(
              shippingProfileManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the shipping profiles', () => {
            expect(result).toStrictEqual({
              shippingProfiles: [SHIPPING_PROFILE_FIXTURE],
            });
          });
        });
      },
    );

    describe('having a query, and shippingProfileManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          shippingProfileManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await shippingProfileGrpcService.findMany({ request: {} });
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
    describe('having a query of a shipping profile', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileManagementInputPortMock.findOne.mockResolvedValueOnce(
            SHIPPING_PROFILE_FIXTURE,
          );

          result = await shippingProfileGrpcService.findOne({
            request: {
              filters: {
                ids: [SHIPPING_PROFILE_FIXTURE.id],
                nameLike: 'Pick',
                storeIds: [SHIPPING_PROFILE_FIXTURE.storeId],
              },
              pagination: { page: 2, pageSize: 5 },
            },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfileManagementInputPort.findOne()', () => {
          expect(
            shippingProfileManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({
            filters: {
              ids: [SHIPPING_PROFILE_FIXTURE.id],
              nameLike: 'Pick',
              storeIds: [SHIPPING_PROFILE_FIXTURE.storeId],
            },
            pagination: { page: 2, pageSize: 5 },
          });
        });

        it('should return the shipping profile', () => {
          expect(result).toStrictEqual({
            shippingProfile: SHIPPING_PROFILE_FIXTURE,
          });
        });
      });
    });

    describe('having a query of no shipping profile', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileManagementInputPortMock.findOne.mockResolvedValueOnce(
            null,
          );

          result = await shippingProfileGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no shipping profile', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having a request', () => {
      let requestFixture: UpdateShippingProfileRequest;

      beforeAll(() => {
        requestFixture = {
          id: SHIPPING_PROFILE_FIXTURE.id,
          name: SHIPPING_PROFILE_FIXTURE.name,
          storeId: SHIPPING_PROFILE_FIXTURE.storeId,
        };
      });

      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          shippingProfileManagementInputPortMock.update.mockResolvedValueOnce(
            SHIPPING_PROFILE_FIXTURE,
          );

          result = await shippingProfileGrpcService.update({
            request: requestFixture,
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call shippingProfileManagementInputPort.update()', () => {
          expect(
            shippingProfileManagementInputPortMock.update,
          ).toHaveBeenCalledExactlyOnceWith({
            id: SHIPPING_PROFILE_FIXTURE.id,
            name: SHIPPING_PROFILE_FIXTURE.name,
            storeId: SHIPPING_PROFILE_FIXTURE.storeId,
          });
        });

        it('should return the shipping profile', () => {
          expect(result).toStrictEqual({
            shippingProfile: SHIPPING_PROFILE_FIXTURE,
          });
        });
      });

      describe('when called, and the input port rejects', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('input port rejected');

          shippingProfileManagementInputPortMock.update.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await shippingProfileGrpcService.update({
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
