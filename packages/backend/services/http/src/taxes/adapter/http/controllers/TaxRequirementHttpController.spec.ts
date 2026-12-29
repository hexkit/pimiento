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
import { type TaxRequirementPage } from '@pimiento/backend-http';
import {
  type CreateManyTaxRequirementRequest,
  type CreateManyTaxRequirementResponse,
  type DeleteManyTaxRequirementRequest,
  type DeleteManyTaxRequirementResponse,
  type TaxRequirementServiceClient,
  type FindManyTaxRequirementResponse,
  type TaxRequirementFindQuery,
  type UpdateTaxRequirementRequest,
  type UpdateTaxRequirementResponse,
} from '@pimiento/backend-tax-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { type TaxNameSearchParameters } from '../models/TaxNameSearchParameters.js';
import { TaxRequirementHttpController } from './TaxRequirementHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const TAX_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedTaxRequirementFindQuery {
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

interface TaxRequirementServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<
      CreateManyTaxRequirementRequest,
      CreateManyTaxRequirementResponse
    >
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<
      DeleteManyTaxRequirementRequest,
      DeleteManyTaxRequirementResponse
    >
  >;
  findMany: Mock<
    GrpcUnaryMethod<TaxRequirementFindQuery, FindManyTaxRequirementResponse>
  >;
  update: Mock<
    GrpcUnaryMethod<UpdateTaxRequirementRequest, UpdateTaxRequirementResponse>
  >;
}

describe(TaxRequirementHttpController, () => {
  let taxRequirementServiceClientMock: TaxRequirementServiceClientMock;
  let taxRequirementHttpController: TaxRequirementHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    taxRequirementServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    taxRequirementHttpController = new TaxRequirementHttpController(
      taxRequirementServiceClientMock as unknown as TaxRequirementServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createTaxRequirement', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRequirementServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxRequirements: [TaxFixtures.anyTaxRequirement],
          }),
        );

        result = await taxRequirementHttpController.createTaxRequirement(
          TaxFixtures.anyTaxRequirement.storeId,
          {
            name: TaxFixtures.anyHttpTaxRequirement.name,
            scope: TaxFixtures.anyHttpTaxRequirement.scope,
            steps: TaxFixtures.anyHttpTaxRequirement.steps,
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRequirementServiceClient.createMany() with the deadline', () => {
        expect(
          taxRequirementServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: TaxFixtures.anyTaxRequirement.storeId,
            taxRequirements: [
              {
                name: TaxFixtures.anyTaxRequirement.name,
                scope: TaxFixtures.anyTaxRequirement.scope,
                steps: TaxFixtures.anyTaxRequirement.steps,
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

      it('should return the created tax requirement', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxRequirement);
      });
    });

    describe('when called, and taxRequirementServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxStoreNotFound;

        taxRequirementServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRequirementHttpController.createTaxRequirement(
            TaxFixtures.anyTaxRequirement.storeId,
            {
              name: TaxFixtures.anyHttpTaxRequirement.name,
              scope: TaxFixtures.anyHttpTaxRequirement.scope,
              steps: TaxFixtures.anyHttpTaxRequirement.steps,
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

  describe('.deleteTaxRequirement', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRequirementServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await taxRequirementHttpController.deleteTaxRequirement(
          TaxFixtures.anyTaxRequirement.storeId,
          TaxFixtures.anyTaxRequirement.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRequirementServiceClient.deleteMany() with the deadline', () => {
        expect(
          taxRequirementServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [TaxFixtures.anyTaxRequirement.id],
            storeId: TaxFixtures.anyTaxRequirement.storeId,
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

    describe('when called, and taxRequirementServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxRequirementNotFound;

        taxRequirementServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRequirementHttpController.deleteTaxRequirement(
            TaxFixtures.anyTaxRequirement.storeId,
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

  describe('.searchTaxRequirements', () => {
    describe.each<
      [string, TaxNameSearchParameters, PaginatedTaxRequirementFindQuery]
    >([
      [
        'no nameLike',
        {},
        {
          filters: {
            ids: [],
            nameLike: undefined,
            storeIds: [TaxFixtures.anyTaxRequirement.storeId],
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
            storeIds: [TaxFixtures.anyTaxRequirement.storeId],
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
            storeIds: [TaxFixtures.anyTaxRequirement.storeId],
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
            storeIds: [TaxFixtures.anyTaxRequirement.storeId],
          },
          pagination: { page: 3, pageSize: 50 },
        },
      ],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: TaxNameSearchParameters,
        expectedRequest: PaginatedTaxRequirementFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxRequirementServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                taxRequirements: [TaxFixtures.anyTaxRequirement],
              }),
            );

            result = await taxRequirementHttpController.searchTaxRequirements(
              TaxFixtures.anyTaxRequirement.storeId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxRequirementServiceClient.findMany() with the deadline', () => {
            expect(
              taxRequirementServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should return the TaxRequirementPage', () => {
            const expected: TaxRequirementPage = {
              items: [TaxFixtures.anyHttpTaxRequirement],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and taxRequirementServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidTaxQuery;

        taxRequirementServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRequirementHttpController.searchTaxRequirements(
            TaxFixtures.anyTaxRequirement.storeId,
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

  describe('.updateTaxRequirement', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRequirementServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxRequirement: TaxFixtures.anyTaxRequirement,
          }),
        );

        result = await taxRequirementHttpController.updateTaxRequirement(
          TaxFixtures.anyTaxRequirement.storeId,
          TaxFixtures.anyTaxRequirement.id,
          { steps: TaxFixtures.anyHttpTaxRequirement.steps },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRequirementServiceClient.update() with the deadline', () => {
        expect(
          taxRequirementServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            id: TaxFixtures.anyTaxRequirement.id,
            name: undefined,
            steps: { values: TaxFixtures.anyTaxRequirement.steps },
            storeId: TaxFixtures.anyTaxRequirement.storeId,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the updated tax requirement', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxRequirement);
      });
    });

    describe('when called, and taxRequirementServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxRequirementNotFound;

        taxRequirementServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRequirementHttpController.updateTaxRequirement(
            TaxFixtures.anyTaxRequirement.storeId,
            'not-a-uuid',
            { steps: TaxFixtures.anyHttpTaxRequirement.steps },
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
