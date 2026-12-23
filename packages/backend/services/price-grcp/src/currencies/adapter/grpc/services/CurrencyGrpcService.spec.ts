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
  type Currency,
  type CurrencyManagementInputPort,
  type CurrencyToCreate,
  type CurrencyToUpdate,
  type CurrencyFindQuery,
} from '@pimiento/backend-price-application';
import {
  type CreateManyCurrencyRequest,
  type DeleteCurrencyRequest,
  type UpdateCurrencyRequest,
  type CurrencyFindQuery as CurrencyFindQueryMessage,
} from '@pimiento/backend-price-currency-grpc';

import { CurrencyGrpcService } from './CurrencyGrpcService.js';

describe(CurrencyGrpcService, () => {
  let currencyManagementInputPortMock: Mocked<
    Pick<
      CurrencyManagementInputPort,
      'createMany' | 'delete' | 'findMany' | 'findOne' | 'update'
    >
  >;
  let currencyGrpcService: CurrencyGrpcService;

  beforeAll(() => {
    currencyManagementInputPortMock = {
      createMany: vitest.fn(async (): Promise<Currency[]> => []),
      delete: vitest.fn(),
      findMany: vitest.fn(async (): Promise<Currency[]> => []),
      findOne: vitest.fn(async (): Promise<Currency | null> => null),
      update: vitest.fn(async (): Promise<Currency | null> => null),
    };

    currencyGrpcService = new CurrencyGrpcService(
      currencyManagementInputPortMock as unknown as CurrencyManagementInputPort,
    );
  });

  describe('.createMany', () => {
    describe('having currencies', () => {
      let currenciesFixture: Currency[];
      let currenciesToCreateFixture: CurrencyToCreate[];
      let requestFixture: CreateManyCurrencyRequest;
      let result: unknown;

      beforeAll(async () => {
        const euro: Currency = {
          code: 'eur',
          decimal_digits: 2,
          id: '10000000-0000-4000-8000-000000000001',
          name: 'Euro',
          native_symbol: '€',
          symbol: '€',
        };
        const usDollar: Currency = {
          code: 'usd',
          decimal_digits: 2,
          id: '10000000-0000-4000-8000-000000000002',
          name: 'US Dollar',
          native_symbol: '$',
          symbol: '$',
        };

        currenciesFixture = [euro, usDollar];
        currenciesToCreateFixture = [
          {
            code: 'eur',
            decimal_digits: 2,
            name: 'Euro',
            native_symbol: '€',
            symbol: '€',
          },
          {
            code: 'usd',
            decimal_digits: 2,
            name: 'US Dollar',
            native_symbol: '$',
            symbol: '$',
          },
        ];
        requestFixture = {
          currencies: [
            {
              code: 'eur',
              decimalDigits: 2,
              name: 'Euro',
              nativeSymbol: '€',
              symbol: '€',
            },
            {
              code: 'usd',
              decimalDigits: 2,
              name: 'US Dollar',
              nativeSymbol: '$',
              symbol: '$',
            },
          ],
        };

        currencyManagementInputPortMock.createMany.mockResolvedValueOnce(
          currenciesFixture,
        );

        result = await currencyGrpcService.createMany({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create the currencies', () => {
        expect(
          currencyManagementInputPortMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith(currenciesToCreateFixture);
      });

      it('should return the currencies', () => {
        expect(result).toStrictEqual({
          currencies: [
            {
              code: 'eur',
              decimalDigits: 2,
              id: '10000000-0000-4000-8000-000000000001',
              name: 'Euro',
              nativeSymbol: '€',
              symbol: '€',
            },
            {
              code: 'usd',
              decimalDigits: 2,
              id: '10000000-0000-4000-8000-000000000002',
              name: 'US Dollar',
              nativeSymbol: '$',
              symbol: '$',
            },
          ],
        });
      });
    });

    describe('having no currencies', () => {
      let result: unknown;

      beforeAll(async () => {
        currencyManagementInputPortMock.createMany.mockResolvedValueOnce([]);

        result = await currencyGrpcService.createMany({
          request: {
            currencies: [],
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should create no currencies', () => {
        expect(
          currencyManagementInputPortMock.createMany,
        ).toHaveBeenCalledExactlyOnceWith([]);
      });

      it('should return no currencies', () => {
        expect(result).toStrictEqual({
          currencies: [],
        });
      });
    });
  });

  describe('.delete', () => {
    describe('having an id', () => {
      let requestFixture: DeleteCurrencyRequest;
      let result: unknown;

      beforeAll(async () => {
        requestFixture = {
          id: '10000000-0000-4000-8000-000000000002',
        };

        result = await currencyGrpcService.delete({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should delete the currency', () => {
        expect(
          currencyManagementInputPortMock.delete,
        ).toHaveBeenCalledExactlyOnceWith(requestFixture.id);
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });

  describe('.findMany', () => {
    describe.each<[string, CurrencyFindQueryMessage, CurrencyFindQuery]>([
      ['an empty query', {}, { filters: {} }],
      ['no codes', { filters: { codes: [] } }, { filters: {} }],
      [
        'codes',
        { filters: { codes: ['usd'] } },
        { filters: { codes: ['usd'] } },
      ],
    ])(
      'having %s',
      (
        _: string,
        queryMessageFixture: CurrencyFindQueryMessage,
        expectedQuery: CurrencyFindQuery,
      ) => {
        describe('when called', () => {
          let result: unknown;

          beforeAll(async () => {
            currencyManagementInputPortMock.findMany.mockResolvedValueOnce([
              {
                code: 'usd',
                decimal_digits: 2,
                id: '10000000-0000-4000-8000-000000000002',
                name: 'US Dollar',
                native_symbol: '$',
                symbol: '$',
              },
            ]);

            result = await currencyGrpcService.findMany({
              request: queryMessageFixture,
            });
          });

          afterAll(() => {
            vitest.clearAllMocks();
          });

          it('should call currencyManagementInputPort.findMany()', () => {
            expect(
              currencyManagementInputPortMock.findMany,
            ).toHaveBeenCalledExactlyOnceWith(expectedQuery);
          });

          it('should return the currencies', () => {
            expect(result).toStrictEqual({
              currencies: [
                {
                  code: 'usd',
                  decimalDigits: 2,
                  id: '10000000-0000-4000-8000-000000000002',
                  name: 'US Dollar',
                  nativeSymbol: '$',
                  symbol: '$',
                },
              ],
            });
          });
        });
      },
    );

    describe('having a query, and currencyManagementInputPort.findMany() rejects', () => {
      describe('when called', () => {
        let errorFixture: Error;
        let thrown: unknown;

        beforeAll(async () => {
          errorFixture = new Error('findMany rejected');

          currencyManagementInputPortMock.findMany.mockRejectedValueOnce(
            errorFixture,
          );

          try {
            await currencyGrpcService.findMany({ request: {} });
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
    describe('having a query of a currency', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          currencyManagementInputPortMock.findOne.mockResolvedValueOnce({
            code: 'usd',
            decimal_digits: 2,
            id: '10000000-0000-4000-8000-000000000002',
            name: 'US Dollar',
            native_symbol: '$',
            symbol: '$',
          });

          result = await currencyGrpcService.findOne({
            request: { filters: { codes: ['usd'] } },
          });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should call currencyManagementInputPort.findOne()', () => {
          expect(
            currencyManagementInputPortMock.findOne,
          ).toHaveBeenCalledExactlyOnceWith({ filters: { codes: ['usd'] } });
        });

        it('should return the currency', () => {
          expect(result).toStrictEqual({
            currency: {
              code: 'usd',
              decimalDigits: 2,
              id: '10000000-0000-4000-8000-000000000002',
              name: 'US Dollar',
              nativeSymbol: '$',
              symbol: '$',
            },
          });
        });
      });
    });

    describe('having a query of no currency', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(async () => {
          currencyManagementInputPortMock.findOne.mockResolvedValueOnce(null);

          result = await currencyGrpcService.findOne({ request: {} });
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should return no currency', () => {
          expect(result).toStrictEqual({});
        });
      });
    });
  });

  describe('.update', () => {
    describe('having an update with every mutable field', () => {
      let currencyToUpdateFixture: CurrencyToUpdate;
      let requestFixture: UpdateCurrencyRequest;
      let result: unknown;

      beforeAll(async () => {
        currencyToUpdateFixture = {
          code: 'usd',
          decimal_digits: 2,
          name: 'US Dollar',
          native_symbol: '$',
          symbol: 'USD',
        };
        requestFixture = {
          code: 'usd',
          decimalDigits: 2,
          name: 'US Dollar',
          nativeSymbol: '$',
          symbol: 'USD',
        };
        currencyManagementInputPortMock.update.mockResolvedValueOnce({
          code: 'usd',
          decimal_digits: 2,
          id: '10000000-0000-4000-8000-000000000002',
          name: 'US Dollar',
          native_symbol: '$',
          symbol: 'USD',
        });

        result = await currencyGrpcService.update({
          request: requestFixture,
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should update the currency', () => {
        expect(
          currencyManagementInputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith(currencyToUpdateFixture);
      });

      it('should return the currency', () => {
        expect(result).toStrictEqual({
          currency: {
            code: 'usd',
            decimalDigits: 2,
            id: '10000000-0000-4000-8000-000000000002',
            name: 'US Dollar',
            nativeSymbol: '$',
            symbol: 'USD',
          },
        });
      });
    });

    describe('having an update with no mutable field', () => {
      let currencyToUpdateFixture: CurrencyToUpdate;
      let result: unknown;

      beforeAll(async () => {
        currencyToUpdateFixture = {
          code: 'usd',
        };
        currencyManagementInputPortMock.update.mockResolvedValueOnce({
          code: 'usd',
          decimal_digits: 2,
          id: '10000000-0000-4000-8000-000000000002',
          name: 'US Dollar',
          native_symbol: '$',
          symbol: '$',
        });

        result = await currencyGrpcService.update({
          request: {
            code: 'usd',
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should update the currency with no mutable field', () => {
        expect(
          currencyManagementInputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith(currencyToUpdateFixture);
      });

      it('should return the currency', () => {
        expect(result).toStrictEqual({
          currency: {
            code: 'usd',
            decimalDigits: 2,
            id: '10000000-0000-4000-8000-000000000002',
            name: 'US Dollar',
            nativeSymbol: '$',
            symbol: '$',
          },
        });
      });
    });

    describe('having an update the following read finds no currency for', () => {
      let result: unknown;

      beforeAll(async () => {
        currencyManagementInputPortMock.update.mockResolvedValueOnce(null);

        result = await currencyGrpcService.update({
          request: {
            code: 'usd',
            name: 'US Dollar',
          },
        });
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should update the currency', () => {
        expect(
          currencyManagementInputPortMock.update,
        ).toHaveBeenCalledExactlyOnceWith({
          code: 'usd',
          name: 'US Dollar',
        });
      });

      it('should return an empty response', () => {
        expect(result).toStrictEqual({});
      });
    });
  });
});
