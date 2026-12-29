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
import { type TaxClassPage } from '@pimiento/backend-http';
import {
  type CreateManyTaxClassRequest,
  type CreateManyTaxClassResponse,
  type DeleteManyTaxClassRequest,
  type DeleteManyTaxClassResponse,
  type TaxClassServiceClient,
  type FindManyTaxClassResponse,
  type TaxClassFindQuery,
  type UpdateTaxClassRequest,
  type UpdateTaxClassResponse,
} from '@pimiento/backend-tax-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';
import { TaxClassHttpController } from './TaxClassHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const TAX_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedTaxClassFindQuery {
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

interface TaxClassServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyTaxClassRequest, CreateManyTaxClassResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyTaxClassRequest, DeleteManyTaxClassResponse>
  >;
  findMany: Mock<GrpcUnaryMethod<TaxClassFindQuery, FindManyTaxClassResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateTaxClassRequest, UpdateTaxClassResponse>>;
}

describe(TaxClassHttpController, () => {
  let taxClassServiceClientMock: TaxClassServiceClientMock;
  let taxClassHttpController: TaxClassHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    taxClassServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    taxClassHttpController = new TaxClassHttpController(
      taxClassServiceClientMock as unknown as TaxClassServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createTaxClass', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxClassServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxClasses: [TaxFixtures.anyTaxClass],
          }),
        );

        result = await taxClassHttpController.createTaxClass(
          TaxFixtures.anyTaxClass.storeId,
          { name: TaxFixtures.anyTaxClass.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxClassServiceClient.createMany() with the deadline', () => {
        expect(
          taxClassServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: TaxFixtures.anyTaxClass.storeId,
            taxClasses: [{ name: TaxFixtures.anyTaxClass.name }],
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the created tax class', () => {
        expect(result).toStrictEqual({
          id: TaxFixtures.anyTaxClass.id,
          name: TaxFixtures.anyTaxClass.name,
          storeId: TaxFixtures.anyTaxClass.storeId,
        });
      });
    });

    describe('when called, and taxClassServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxStoreNotFound;

        taxClassServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxClassHttpController.createTaxClass(
            TaxFixtures.anyTaxClass.storeId,
            { name: TaxFixtures.anyTaxClass.name },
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

  describe('.deleteTaxClass', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxClassServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await taxClassHttpController.deleteTaxClass(
          TaxFixtures.anyTaxClass.storeId,
          TaxFixtures.anyTaxClass.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxClassServiceClient.deleteMany() with the deadline', () => {
        expect(
          taxClassServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [TaxFixtures.anyTaxClass.id],
            storeId: TaxFixtures.anyTaxClass.storeId,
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

    describe('when called, and taxClassServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxClassNotFound;

        taxClassServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxClassHttpController.deleteTaxClass(
            TaxFixtures.anyTaxClass.storeId,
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

  describe('.searchTaxClasses', () => {
    describe.each<
      [string, TaxNameSearchParameters, PaginatedTaxClassFindQuery]
    >([
      [
        'no nameLike',
        {},
        {
          filters: {
            ids: [],
            nameLike: undefined,
            storeIds: [TaxFixtures.anyTaxClass.storeId],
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
            storeIds: [TaxFixtures.anyTaxClass.storeId],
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
            storeIds: [TaxFixtures.anyTaxClass.storeId],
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
            storeIds: [TaxFixtures.anyTaxClass.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: TaxNameSearchParameters,
        expectedRequest: PaginatedTaxClassFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxClassServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                taxClasses: [TaxFixtures.anyTaxClass],
              }),
            );

            result = await taxClassHttpController.searchTaxClasses(
              TaxFixtures.anyTaxClass.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxClassServiceClient.findMany() with the deadline', () => {
            expect(
              taxClassServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should return the TaxClassPage', () => {
            const expected: TaxClassPage = {
              items: [
                {
                  id: TaxFixtures.anyTaxClass.id,
                  name: TaxFixtures.anyTaxClass.name,
                  storeId: TaxFixtures.anyTaxClass.storeId,
                },
              ],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and taxClassServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidTaxQuery;

        taxClassServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxClassHttpController.searchTaxClasses(
            TaxFixtures.anyTaxClass.storeId,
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

  describe('.updateTaxClass', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxClassServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxClass: TaxFixtures.anyTaxClass,
          }),
        );

        result = await taxClassHttpController.updateTaxClass(
          TaxFixtures.anyTaxClass.storeId,
          TaxFixtures.anyTaxClass.id,
          { name: TaxFixtures.anyTaxClass.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxClassServiceClient.update() with the deadline', () => {
        expect(
          taxClassServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            id: TaxFixtures.anyTaxClass.id,
            name: TaxFixtures.anyTaxClass.name,
            storeId: TaxFixtures.anyTaxClass.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the renamed tax class', () => {
        expect(result).toStrictEqual({
          id: TaxFixtures.anyTaxClass.id,
          name: TaxFixtures.anyTaxClass.name,
          storeId: TaxFixtures.anyTaxClass.storeId,
        });
      });
    });

    describe('when called, and taxClassServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxClassNotFound;

        taxClassServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxClassHttpController.updateTaxClass(
            TaxFixtures.anyTaxClass.storeId,
            'not-a-uuid',
            { name: TaxFixtures.anyTaxClass.name },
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
