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
import { type CurrencyCreation } from '@pimiento/backend-http';
import {
  type CreateManyCurrencyRequest,
  type CreateManyCurrencyResponse,
  type CurrencyFindQuery,
  type CurrencyServiceClient,
  type DeleteCurrencyRequest,
  type DeleteCurrencyResponse,
  type FindManyCurrencyResponse,
  type FindOneCurrencyResponse,
  type UpdateCurrencyRequest,
  type UpdateCurrencyResponse,
} from '@pimiento/backend-price-currency-grpc';

import {
  answerGrpcUnaryWith,
  failGrpcUnaryWith,
} from '../../../../grpc/adapter/grpc/fixtures/grpcUnaryMethodMocks.js';
import { GrpcServiceErrorFixtures } from '../../../../problems/adapter/grpc/fixtures/GrpcServiceErrorFixtures.js';
import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { PriceFixtures } from '../fixtures/PriceFixtures.js';
import { type CurrencySearchParameters } from '../models/CurrencySearchParameters.js';
import { CurrencyHttpController } from './CurrencyHttpController.js';

const NOW_MILLISECONDS: number = 1_765_000_000_000;
const GRPC_TIMEOUT_MILLISECONDS: number = 5000;

const CURRENCY_CREATION_FIXTURE: CurrencyCreation = {
  code: 'usd',
  decimalDigits: 2,
  name: 'US Dollar',
  nativeSymbol: '$',
  symbol: 'US$',
};

interface CurrencyServiceClientMock {
  createMany: Mock<
    GrpcUnaryMethod<CreateManyCurrencyRequest, CreateManyCurrencyResponse>
  >;
  delete: Mock<GrpcUnaryMethod<DeleteCurrencyRequest, DeleteCurrencyResponse>>;
  findMany: Mock<GrpcUnaryMethod<CurrencyFindQuery, FindManyCurrencyResponse>>;
  findOne: Mock<GrpcUnaryMethod<CurrencyFindQuery, FindOneCurrencyResponse>>;
  update: Mock<GrpcUnaryMethod<UpdateCurrencyRequest, UpdateCurrencyResponse>>;
}

describe(CurrencyHttpController, () => {
  let currencyServiceClientMock: CurrencyServiceClientMock;
  let currencyHttpController: CurrencyHttpController;

  beforeAll(() => {
    vitest.useFakeTimers({ now: NOW_MILLISECONDS });

    currencyServiceClientMock = {
      createMany: vitest.fn(),
      delete: vitest.fn(),
      findMany: vitest.fn(),
      findOne: vitest.fn(),
      update: vitest.fn(),
    };

    currencyHttpController = new CurrencyHttpController(
      currencyServiceClientMock as unknown as CurrencyServiceClient,
    );
  });

  afterAll(() => {
    vitest.useRealTimers();
  });

  describe('.createCurrency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        currencyServiceClientMock.createMany.mockImplementationOnce(
          answerGrpcUnaryWith({ currencies: [PriceFixtures.anyCurrency] }),
        );

        result = await currencyHttpController.createCurrency(
          CURRENCY_CREATION_FIXTURE,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currencyServiceClient.createMany() with the deadline', () => {
        expect(
          currencyServiceClientMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(
          { currencies: [CURRENCY_CREATION_FIXTURE] },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the created currency', () => {
        expect(result).toStrictEqual(CURRENCY_CREATION_FIXTURE);
      });
    });

    describe('when called, and currencyServiceClient.createMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withCurrencyCodeAlreadyUsed;

        currencyServiceClientMock.createMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await currencyHttpController.createCurrency(
            CURRENCY_CREATION_FIXTURE,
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

  describe('.deleteCurrency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        currencyServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ currency: PriceFixtures.anyCurrency }),
        );

        currencyServiceClientMock.delete.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        result = await currencyHttpController.deleteCurrency('usd');
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currencyServiceClient.findOne() with the deadline', () => {
        expect(
          currencyServiceClientMock.findOne,
        ).toHaveBeenCalledExactlyOnceWith(
          { filters: { codes: ['usd'] } },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should call currencyServiceClient.delete() with the deadline', () => {
        expect(
          currencyServiceClientMock.delete,
        ).toHaveBeenCalledExactlyOnceWith(
          { id: PriceFixtures.anyCurrency.id },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return undefined', () => {
        expect(result).toBeUndefined();
      });
    });

    describe('when called, and no currency has the code', () => {
      let thrown: unknown;

      beforeAll(async () => {
        currencyServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await currencyHttpController.deleteCurrency('xyz');
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a currency-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(new ProblemError('currency-not-found'));
      });

      it('should not call currencyServiceClient.delete()', () => {
        expect(currencyServiceClientMock.delete).not.toHaveBeenCalled();
      });
    });

    describe('when called, and currencyServiceClient.delete() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withCurrencyInUse;

        currencyServiceClientMock.findOne.mockImplementationOnce(
          answerGrpcUnaryWith({ currency: PriceFixtures.anyCurrency }),
        );

        currencyServiceClientMock.delete.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await currencyHttpController.deleteCurrency('usd');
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

  describe('.listCurrencies', () => {
    describe.each<[string, CurrencySearchParameters, string[]]>([
      ['no codes', {}, []],
      ['one code', { codes: 'usd' }, ['usd']],
      ['two codes', { codes: ['eur', 'usd'] }, ['eur', 'usd']],
    ])(
      'having %s',
      (
        _: string,
        parametersFixture: CurrencySearchParameters,
        expectedCodes: string[],
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            currencyServiceClientMock.findMany.mockImplementationOnce(
              answerGrpcUnaryWith({ currencies: [PriceFixtures.anyCurrency] }),
            );

            result =
              await currencyHttpController.listCurrencies(parametersFixture);
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call currencyServiceClient.findMany() with the deadline', () => {
            expect(
              currencyServiceClientMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(
              { filters: { codes: expectedCodes } },
              new Metadata(),
              { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
              expect.any(Function),
            );
          });

          it('should return the currencies', () => {
            expect(result).toStrictEqual({
              currencies: [CURRENCY_CREATION_FIXTURE],
            });
          });
        });
      },
    );

    describe('when called, and currencyServiceClient.findMany() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withPriceDatabaseUnavailable;

        currencyServiceClientMock.findMany.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await currencyHttpController.listCurrencies({});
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

  describe('.updateCurrency', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(async () => {
        currencyServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({ currency: PriceFixtures.anyCurrency }),
        );

        result = await currencyHttpController.updateCurrency('usd', {
          name: 'US Dollar',
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call currencyServiceClient.update() with the deadline', () => {
        expect(
          currencyServiceClientMock.update,
        ).toHaveBeenCalledExactlyOnceWith(
          { code: 'usd', name: 'US Dollar' },
          new Metadata(),
          { deadline: NOW_MILLISECONDS + GRPC_TIMEOUT_MILLISECONDS },
          expect.any(Function),
        );
      });

      it('should return the updated currency', () => {
        expect(result).toStrictEqual(CURRENCY_CREATION_FIXTURE);
      });
    });

    describe('when called, and no currency has the code', () => {
      let thrown: unknown;

      beforeAll(async () => {
        currencyServiceClientMock.update.mockImplementationOnce(
          answerGrpcUnaryWith({}),
        );

        try {
          await currencyHttpController.updateCurrency('xyz', {
            name: 'US Dollar',
          });
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should throw a currency-not-found ProblemError', () => {
        expect(thrown).toStrictEqual(new ProblemError('currency-not-found'));
      });
    });

    describe('when called, and currencyServiceClient.update() fails', () => {
      let errorFixture: ServiceError;
      let thrown: unknown;

      beforeAll(async () => {
        errorFixture = GrpcServiceErrorFixtures.withCurrencySymbolAlreadyUsed;

        currencyServiceClientMock.update.mockImplementationOnce(
          failGrpcUnaryWith(errorFixture),
        );

        try {
          await currencyHttpController.updateCurrency('usd', { symbol: '€' });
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
