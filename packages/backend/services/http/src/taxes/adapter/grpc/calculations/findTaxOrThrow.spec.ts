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
import {
  type FindOneTaxResponse,
  type TaxFindQuery,
  type TaxServiceClient,
} from '@pimiento/backend-tax-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { TaxFixtures } from '../../http/fixtures/TaxFixtures.js';
import { TAX_GRPC_TIMEOUT_MILLISECONDS } from '../data/taxGrpcTimeoutMilliseconds.js';
import { findTaxOrThrow } from './findTaxOrThrow.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;

interface TaxServiceClientMock {
  findOne: Mock<GrpcUnaryMethod<TaxFindQuery, FindOneTaxResponse>>;
}

describe(findTaxOrThrow, () => {
  let taxServiceClientMock: TaxServiceClientMock;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    taxServiceClientMock = {
      findOne: vitest.fn(),
    };
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('when called, and taxServiceClient.findOne() answers a tax', () => {
    let result: unknown;

    beforeAll(async () => {
      taxServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({
          tax: TaxFixtures.anyTax,
        }),
      );

      result = await findTaxOrThrow(
        taxServiceClientMock as unknown as TaxServiceClient,
        TaxFixtures.anyTax.storeId,
        TaxFixtures.anyTax.id,
      );
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should call taxServiceClient.findOne() with the deadline', () => {
      expect(taxServiceClientMock.findOne).toHaveBeenCalledExactlyOnceWith(
        {
          filters: {
            ids: [TaxFixtures.anyTax.id],
            storeIds: [TaxFixtures.anyTax.storeId],
            taxZoneIds: [],
          },
        },
        new Metadata(),
        { deadline: NOW_MILLISECONDS + TAX_GRPC_TIMEOUT_MILLISECONDS },
        expect.any(Function),
      );
    });

    it('should return the tax', () => {
      expect(result).toStrictEqual(TaxFixtures.anyTax);
    });
  });

  describe('when called, and taxServiceClient.findOne() answers no tax', () => {
    let thrown: unknown;

    beforeAll(async () => {
      taxServiceClientMock.findOne.mockImplementationOnce(
        answerGrpcUnaryWith({}),
      );

      try {
        await findTaxOrThrow(
          taxServiceClientMock as unknown as TaxServiceClient,
          TaxFixtures.anyTax.storeId,
          TaxFixtures.anyTax.id,
        );
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw a tax-not-found ProblemError', () => {
      expect(thrown).toStrictEqual(new ProblemError('tax-not-found'));
    });
  });

  describe('when called, and taxServiceClient.findOne() fails', () => {
    let errorFixture: ServiceError;
    let thrown: unknown;

    beforeAll(async () => {
      errorFixture = GrpcServiceErrorFixtures.withUnavailable;

      taxServiceClientMock.findOne.mockImplementationOnce(
        failGrpcUnaryWith(errorFixture),
      );

      try {
        await findTaxOrThrow(
          taxServiceClientMock as unknown as TaxServiceClient,
          TaxFixtures.anyTax.storeId,
          TaxFixtures.anyTax.id,
        );
      } catch (error: unknown) {
        thrown = error;
      }
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should throw the gRPC error', () => {
      expect(thrown).toBe(errorFixture);
    });
  });
});
