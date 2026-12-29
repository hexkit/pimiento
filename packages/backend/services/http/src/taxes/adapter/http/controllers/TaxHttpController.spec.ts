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
import { type TaxPage } from '@pimiento/backend-http';
import {
  type CreateManyTaxRequest,
  type CreateManyTaxResponse,
  type DeleteManyTaxRequest,
  type DeleteManyTaxResponse,
  type TaxServiceClient,
  type FindManyTaxResponse,
  type TaxFindQuery,
  type UpdateTaxRequest,
  type UpdateTaxResponse,
} from '@pimiento/backend-tax-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';
import { TaxHttpController } from './TaxHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const TAX_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedTaxFindQuery {
  filters: {
    ids: string[];
    nameLike: string | undefined;
    storeIds: string[];
    taxZoneIds: string[];
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface TaxServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyTaxRequest, CreateManyTaxResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyTaxRequest, DeleteManyTaxResponse>
  >;
  findMany: Mock<GrpcUnaryMethod<TaxFindQuery, FindManyTaxResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateTaxRequest, UpdateTaxResponse>>;
}

describe(TaxHttpController, () => {
  let taxServiceClientMock: TaxServiceClientMock;
  let taxHttpController: TaxHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    taxServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    taxHttpController = new TaxHttpController(
      taxServiceClientMock as unknown as TaxServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createTax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxes: [TaxFixtures.anyTax],
          }),
        );

        result = await taxHttpController.createTax(TaxFixtures.anyTax.storeId, {
          effect: TaxFixtures.anyHttpTax.effect,
          isNeverIncluded: TaxFixtures.anyHttpTax.isNeverIncluded,
          name: TaxFixtures.anyHttpTax.name,
          place: TaxFixtures.anyHttpTax.place,
          relations: TaxFixtures.anyHttpTax.relations,
          rounding: TaxFixtures.anyHttpTax.rounding,
          scope: TaxFixtures.anyHttpTax.scope,
          taxZoneId: TaxFixtures.anyHttpTax.taxZoneId,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxServiceClient.createMany() with the deadline', () => {
        expect(taxServiceClientMock.createMany).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: TaxFixtures.anyTax.storeId,
            taxes: [
              {
                effect: TaxFixtures.anyTax.effect,
                name: TaxFixtures.anyTax.name,
                neverIncluded: TaxFixtures.anyTax.neverIncluded,
                place: TaxFixtures.anyTax.place,
                relations: TaxFixtures.anyTax.relations,
                rounding: TaxFixtures.anyTax.rounding,
                scope: TaxFixtures.anyTax.scope,
                taxZoneId: TaxFixtures.anyTax.taxZoneId,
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

      it('should return the created tax', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTax);
      });
    });

    describe('when called, and taxServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxStoreNotFound;

        taxServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxHttpController.createTax(TaxFixtures.anyTax.storeId, {
            effect: TaxFixtures.anyHttpTax.effect,
            isNeverIncluded: TaxFixtures.anyHttpTax.isNeverIncluded,
            name: TaxFixtures.anyHttpTax.name,
            place: TaxFixtures.anyHttpTax.place,
            relations: TaxFixtures.anyHttpTax.relations,
            rounding: TaxFixtures.anyHttpTax.rounding,
            scope: TaxFixtures.anyHttpTax.scope,
            taxZoneId: TaxFixtures.anyHttpTax.taxZoneId,
          });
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

  describe('.deleteTax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await taxHttpController.deleteTax(
          TaxFixtures.anyTax.storeId,
          TaxFixtures.anyTax.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxServiceClient.deleteMany() with the deadline', () => {
        expect(taxServiceClientMock.deleteMany).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [TaxFixtures.anyTax.id],
            storeId: TaxFixtures.anyTax.storeId,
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

    describe('when called, and taxServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxNotFound;

        taxServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxHttpController.deleteTax(
            TaxFixtures.anyTax.storeId,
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

  describe('.searchTaxes', () => {
    describe.each<[string, TaxNameSearchParameters, PaginatedTaxFindQuery]>([
      [
        'no nameLike',
        {},
        {
          filters: {
            ids: [],
            nameLike: undefined,
            storeIds: [TaxFixtures.anyTax.storeId],
            taxZoneIds: [],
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
            storeIds: [TaxFixtures.anyTax.storeId],
            taxZoneIds: [],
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
            storeIds: [TaxFixtures.anyTax.storeId],
            taxZoneIds: [],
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
            storeIds: [TaxFixtures.anyTax.storeId],
            taxZoneIds: [],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: TaxNameSearchParameters,
        expectedRequest: PaginatedTaxFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                taxes: [TaxFixtures.anyTax],
              }),
            );

            result = await taxHttpController.searchTaxes(
              TaxFixtures.anyTax.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxServiceClient.findMany() with the deadline', () => {
            expect(
              taxServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should return the TaxPage', () => {
            const expected: TaxPage = {
              items: [TaxFixtures.anyHttpTax],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and taxServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidTaxQuery;

        taxServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxHttpController.searchTaxes(TaxFixtures.anyTax.storeId, {
            nameLike: '   ',
          });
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

  describe('.updateTax', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            tax: TaxFixtures.anyTax,
          }),
        );

        result = await taxHttpController.updateTax(
          TaxFixtures.anyTax.storeId,
          TaxFixtures.anyTax.id,
          { name: TaxFixtures.anyHttpTax.name },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxServiceClient.update() with the deadline', () => {
        expect(taxServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
          {
            effect: undefined,
            id: TaxFixtures.anyTax.id,
            name: TaxFixtures.anyTax.name,
            neverIncluded: undefined,
            place: undefined,
            relations: undefined,
            rounding: undefined,
            storeId: TaxFixtures.anyTax.storeId,
            taxZoneId: undefined,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the updated tax', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTax);
      });
    });

    describe('when called, and taxServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxNotFound;

        taxServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxHttpController.updateTax(
            TaxFixtures.anyTax.storeId,
            'not-a-uuid',
            { name: TaxFixtures.anyHttpTax.name },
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
