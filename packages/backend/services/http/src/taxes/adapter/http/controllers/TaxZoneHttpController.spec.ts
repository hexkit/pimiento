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
import { type TaxZonePage } from '@pimiento/backend-http';
import {
  type CreateManyTaxZoneRequest,
  type CreateManyTaxZoneResponse,
  type DeleteManyTaxZoneRequest,
  type DeleteManyTaxZoneResponse,
  type TaxZoneServiceClient,
  type FindManyTaxZoneResponse,
  type TaxZoneFindQuery,
  type UpdateTaxZoneRequest,
  type UpdateTaxZoneResponse,
} from '@pimiento/backend-tax-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';
import { TaxZoneHttpController } from './TaxZoneHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const TAX_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedTaxZoneFindQuery {
  filters: {
    ids: string[];
    nameLike: string | undefined;
    storeIds: string[];
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface TaxZoneServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyTaxZoneRequest, CreateManyTaxZoneResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyTaxZoneRequest, DeleteManyTaxZoneResponse>
  >;
  findMany: Mock<GrpcUnaryMethod<TaxZoneFindQuery, FindManyTaxZoneResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateTaxZoneRequest, UpdateTaxZoneResponse>>;
}

describe(TaxZoneHttpController, () => {
  let taxZoneServiceClientMock: TaxZoneServiceClientMock;
  let taxZoneHttpController: TaxZoneHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    taxZoneServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    taxZoneHttpController = new TaxZoneHttpController(
      taxZoneServiceClientMock as unknown as TaxZoneServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createTaxZone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxZoneServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxZones: [TaxFixtures.anyTaxZone],
          }),
        );

        result = await taxZoneHttpController.createTaxZone(
          TaxFixtures.anyTaxZone.storeId,
          {
            areas: TaxFixtures.anyHttpTaxZone.areas,
            name: TaxFixtures.anyHttpTaxZone.name,
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxZoneServiceClient.createMany() with the deadline', () => {
        expect(
          taxZoneServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: TaxFixtures.anyTaxZone.storeId,
            taxZones: [
              {
                areas: TaxFixtures.anyTaxZone.areas,
                name: TaxFixtures.anyTaxZone.name,
              },
            ],
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the created tax zone', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxZone);
      });
    });

    describe('when called, and taxZoneServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxStoreNotFound;

        taxZoneServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxZoneHttpController.createTaxZone(
            TaxFixtures.anyTaxZone.storeId,
            {
              areas: TaxFixtures.anyHttpTaxZone.areas,
              name: TaxFixtures.anyHttpTaxZone.name,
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

  describe('.deleteTaxZone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxZoneServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await taxZoneHttpController.deleteTaxZone(
          TaxFixtures.anyTaxZone.storeId,
          TaxFixtures.anyTaxZone.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxZoneServiceClient.deleteMany() with the deadline', () => {
        expect(
          taxZoneServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [TaxFixtures.anyTaxZone.id],
            storeId: TaxFixtures.anyTaxZone.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and taxZoneServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxZoneNotFound;

        taxZoneServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxZoneHttpController.deleteTaxZone(
            TaxFixtures.anyTaxZone.storeId,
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

  describe('.searchTaxZones', () => {
    describe.each<[string, TaxNameSearchParameters, PaginatedTaxZoneFindQuery]>(
      [
        [
          'no nameLike',
          {},
          {
            filters: {
              ids: [],
              nameLike: undefined,
              storeIds: [TaxFixtures.anyTaxZone.storeId],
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
              nameLike: undefined,
              storeIds: [TaxFixtures.anyTaxZone.storeId],
            },
            pagination: { page: 1, pageSize: 10 },
          },
        ],
        [
          'a nameLike',
          { nameLike: 'Book' },
          {
            filters: {
              ids: [],
              nameLike: 'Book',
              storeIds: [TaxFixtures.anyTaxZone.storeId],
            },
            pagination: { page: 1, pageSize: 10 },
          },
        ],
        [
          'a nameLike, a page and a page size',
          { nameLike: 'Book', page: 3, pageSize: 50 },
          {
            filters: {
              ids: [],
              nameLike: 'Book',
              storeIds: [TaxFixtures.anyTaxZone.storeId],
            },
            pagination: { page: 3, pageSize: 50 },
          },
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        parametersFixture: TaxNameSearchParameters,
        expectedRequest: PaginatedTaxZoneFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxZoneServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                taxZones: [TaxFixtures.anyTaxZone],
              }),
            );

            result = await taxZoneHttpController.searchTaxZones(
              TaxFixtures.anyTaxZone.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxZoneServiceClient.findMany() with the deadline', () => {
            expect(
              taxZoneServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should return the TaxZonePage', () => {
            const expected: TaxZonePage = {
              items: [TaxFixtures.anyHttpTaxZone],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and taxZoneServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidTaxQuery;

        taxZoneServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxZoneHttpController.searchTaxZones(
            TaxFixtures.anyTaxZone.storeId,
            { nameLike: '   ' },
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

  describe('.updateTaxZone', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxZoneServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxZone: TaxFixtures.anyTaxZone,
          }),
        );

        result = await taxZoneHttpController.updateTaxZone(
          TaxFixtures.anyTaxZone.storeId,
          TaxFixtures.anyTaxZone.id,
          { areas: TaxFixtures.anyHttpTaxZone.areas },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxZoneServiceClient.update() with the deadline', () => {
        expect(taxZoneServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
          {
            areas: { values: TaxFixtures.anyTaxZone.areas },
            id: TaxFixtures.anyTaxZone.id,
            name: undefined,
            storeId: TaxFixtures.anyTaxZone.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the updated tax zone', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxZone);
      });
    });

    describe('when called, and taxZoneServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxZoneNotFound;

        taxZoneServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxZoneHttpController.updateTaxZone(
            TaxFixtures.anyTaxZone.storeId,
            'not-a-uuid',
            { areas: TaxFixtures.anyHttpTaxZone.areas },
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
