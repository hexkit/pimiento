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
import { type TaxRulePage } from '@pimiento/backend-http';
import {
  type CreateManyTaxRuleRequest,
  type CreateManyTaxRuleResponse,
  type DeleteManyTaxRuleRequest,
  type DeleteManyTaxRuleResponse,
  type FindOneTaxResponse,
  type TaxFindQuery,
  type TaxRuleServiceClient,
  type TaxServiceClient,
  type FindManyTaxRuleResponse,
  type TaxRuleFindQuery,
  type UpdateTaxRuleRequest,
  type UpdateTaxRuleResponse,
} from '@pimiento/backend-tax-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { TaxFixtures } from '../fixtures/TaxFixtures.js';
import { type TaxRuleSearchParameters } from '../models/TaxRuleSearchParameters.js';
import { TaxRuleHttpController } from './TaxRuleHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const TAX_GRPC_TIMEOUT_MILLISECONDS: number = 5000;

interface PaginatedTaxRuleFindQuery {
  filters: {
    ids: string[];
    storeIds: string[];
    taxIds: string[];
  };
  pagination: {
    page: number;
    pageSize: number;
  };
}

interface TaxRuleServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyTaxRuleRequest, CreateManyTaxRuleResponse>
  >;
  deleteMany: Mock<
    GrpcUnaryMethod<DeleteManyTaxRuleRequest, DeleteManyTaxRuleResponse>
  >;
  findMany: Mock<GrpcUnaryMethod<TaxRuleFindQuery, FindManyTaxRuleResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateTaxRuleRequest, UpdateTaxRuleResponse>>;
}

interface TaxServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<TaxFindQuery, FindOneTaxResponse>>;
}

describe(TaxRuleHttpController, () => {
  let taxRuleServiceClientMock: TaxRuleServiceClientMock;
  let taxServiceClientMock: TaxServiceClientMock;
  let taxRuleHttpController: TaxRuleHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    taxRuleServiceClientMock = {
      createMany: vitest.fn(),
      deleteMany: vitest.fn(),
      findMany: vitest.fn(),
      update: vitest.fn(),
    };

    taxServiceClientMock = { findOne: vitest.fn() };

    taxRuleHttpController = new TaxRuleHttpController(
      taxRuleServiceClientMock as unknown as TaxRuleServiceClient,
      taxServiceClientMock as unknown as TaxServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createTaxRule', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRuleServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxRules: [TaxFixtures.anyTaxRule],
          }),
        );

        result = await taxRuleHttpController.createTaxRule(
          TaxFixtures.anyTaxRule.storeId,
          TaxFixtures.anyTaxRule.taxId,
          {
            match: TaxFixtures.anyHttpTaxRule.match,
            name: TaxFixtures.anyHttpTaxRule.name,
            rank: TaxFixtures.anyHttpTaxRule.rank,
            treatment: TaxFixtures.anyHttpTaxRule.treatment,
            validity: TaxFixtures.anyHttpTaxRule.validity,
          },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRuleServiceClient.createMany() with the deadline', () => {
        expect(
          taxRuleServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            storeId: TaxFixtures.anyTaxRule.storeId,
            taxRules: [
              {
                match: TaxFixtures.anyTaxRule.match,
                name: TaxFixtures.anyTaxRule.name,
                rank: TaxFixtures.anyTaxRule.rank,
                taxId: TaxFixtures.anyTaxRule.taxId,
                treatment: TaxFixtures.anyTaxRule.treatment,
                validity: TaxFixtures.anyTaxRule.validity,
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

      it('should return the created tax rule', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxRule);
      });
    });

    describe('when called, and taxRuleServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxStoreNotFound;

        taxRuleServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRuleHttpController.createTaxRule(
            TaxFixtures.anyTaxRule.storeId,
            TaxFixtures.anyTaxRule.taxId,
            {
              match: TaxFixtures.anyHttpTaxRule.match,
              name: TaxFixtures.anyHttpTaxRule.name,
              rank: TaxFixtures.anyHttpTaxRule.rank,
              treatment: TaxFixtures.anyHttpTaxRule.treatment,
              validity: TaxFixtures.anyHttpTaxRule.validity,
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

  describe('.deleteTaxRule', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRuleServiceClientMock.deleteMany.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await taxRuleHttpController.deleteTaxRule(
          TaxFixtures.anyTaxRule.storeId,
          TaxFixtures.anyTaxRule.taxId,
          TaxFixtures.anyTaxRule.id,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRuleServiceClient.deleteMany() with the deadline', () => {
        expect(
          taxRuleServiceClientMock.deleteMany,
        ).toHaveBeenCalledExactlyOnceWith(
          {
            ids: [TaxFixtures.anyTaxRule.id],
            storeId: TaxFixtures.anyTaxRule.storeId,
            taxId: TaxFixtures.anyTaxRule.taxId,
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

    describe('when called, and taxRuleServiceClient.deleteMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxRuleNotFound;

        taxRuleServiceClientMock.deleteMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRuleHttpController.deleteTaxRule(
            TaxFixtures.anyTaxRule.storeId,
            TaxFixtures.anyTaxRule.taxId,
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

  describe('.searchTaxRules', () => {
    describe.each<[string, TaxRuleSearchParameters, PaginatedTaxRuleFindQuery]>(
      [
        [
          'no parameters',
          {},
          {
            filters: {
              ids: [],
              storeIds: [TaxFixtures.anyTaxRule.storeId],
              taxIds: [TaxFixtures.anyTaxRule.taxId],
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
              storeIds: [TaxFixtures.anyTaxRule.storeId],
              taxIds: [TaxFixtures.anyTaxRule.taxId],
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
              storeIds: [TaxFixtures.anyTaxRule.storeId],
              taxIds: [TaxFixtures.anyTaxRule.taxId],
            },
            pagination: { page: 3, pageSize: 50 },
          },
        ],
      ],
    )(
      'having %s',
      (
        _: string,
        parametersFixture: TaxRuleSearchParameters,
        expectedRequest: PaginatedTaxRuleFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            taxRuleServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({
                taxRules: [TaxFixtures.anyTaxRule],
              }),
            );

            result = await taxRuleHttpController.searchTaxRules(
              TaxFixtures.anyTaxRule.storeId,
              TaxFixtures.anyTaxRule.taxId,
              parametersFixture,
            );
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call taxRuleServiceClient.findMany() with the deadline', () => {
            expect(
              taxRuleServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              expectedRequest,
              new Metadata(),
              {
                deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
              },
              expect.any(Function),
            );
          });

          it('should return the TaxRulePage', () => {
            const expected: TaxRulePage = {
              items: [TaxFixtures.anyHttpTaxRule],
              page: expectedRequest.pagination.page,
              pageSize: expectedRequest.pagination.pageSize,
            };

            expect(result).toStrictEqual(expected);
          });
        });
      },
    );

    describe('when called, and there are no tax rules, and taxServiceClient.findOne() answers a tax', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRuleServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ taxRules: [] }),
        );
        taxServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ tax: TaxFixtures.anyTax }),
        );

        result = await taxRuleHttpController.searchTaxRules(
          TaxFixtures.anyTaxRule.storeId,
          TaxFixtures.anyTaxRule.taxId,
          {},
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxServiceClient.findOne()', () => {
        expect(taxServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              ids: [TaxFixtures.anyTaxRule.taxId],
              storeIds: [TaxFixtures.anyTaxRule.storeId],
              taxZoneIds: [],
            },
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return an empty page', () => {
        expect(result).toStrictEqual({ items: [], page: 1, pageSize: 10 });
      });
    });

    describe('when called, and there are no tax rules, and taxServiceClient.findOne() answers no tax', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRuleServiceClientMock.findMany.mockImplementationOnce(
          answerGrpcUnaryWith({ taxRules: [] }),
        );
        taxServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await taxRuleHttpController.searchTaxRules(
            TaxFixtures.anyTaxRule.storeId,
            TaxFixtures.anyTaxRule.taxId,
            {},
          );
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxServiceClient.findOne()', () => {
        expect(taxServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
          {
            filters: {
              ids: [TaxFixtures.anyTaxRule.taxId],
              storeIds: [TaxFixtures.anyTaxRule.storeId],
              taxZoneIds: [],
            },
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should throw a tax-not-found ProblemError', () => {
        expect(result).toStrictEqual(new ProblemError('tax-not-found'));
      });
    });

    describe('when called, and taxRuleServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withInvalidTaxQuery;

        taxRuleServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRuleHttpController.searchTaxRules(
            TaxFixtures.anyTaxRule.storeId,
            TaxFixtures.anyTaxRule.taxId,
            { page: 1 },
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

  describe('.updateTaxRule', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        taxRuleServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({
            taxRule: TaxFixtures.anyTaxRule,
          }),
        );

        result = await taxRuleHttpController.updateTaxRule(
          TaxFixtures.anyTaxRule.storeId,
          TaxFixtures.anyTaxRule.taxId,
          TaxFixtures.anyTaxRule.id,
          { rank: TaxFixtures.anyHttpTaxRule.rank },
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call taxRuleServiceClient.update() with the deadline', () => {
        expect(taxRuleServiceClientMock.update).toHaveBeenCalledExactlyOnceWith(
          {
            id: TaxFixtures.anyTaxRule.id,
            match: undefined,
            name: undefined,
            rank: TaxFixtures.anyTaxRule.rank,
            storeId: TaxFixtures.anyTaxRule.storeId,
            taxId: TaxFixtures.anyTaxRule.taxId,
            treatment: undefined,
            validity: undefined,
          },
          new Metadata(),
          {
            deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS,
          },
          expect.any(Function),
        );
      });

      it('should return the updated tax rule', () => {
        expect(result).toStrictEqual(TaxFixtures.anyHttpTaxRule);
      });
    });

    describe('when called, and taxRuleServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withTaxRuleNotFound;

        taxRuleServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await taxRuleHttpController.updateTaxRule(
            TaxFixtures.anyTaxRule.storeId,
            TaxFixtures.anyTaxRule.taxId,
            'not-a-uuid',
            { rank: TaxFixtures.anyHttpTaxRule.rank },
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
