import 'reflect-metadata';

import { RPC, Service, UseErrorFilter } from '@inversifyjs/grpc-core';
import { readRepeatedFilter } from '@pimiento/backend-grpc';
import {
  type Currency,
  type CurrencyFindQuery,
  CurrencyManagementInputPort,
  type CurrencyToCreate,
  type CurrencyToUpdate,
} from '@pimiento/backend-price-application';
import {
  type Currency as CurrencyMessage,
  type CurrencyFindQuery as CurrencyFindQueryMessage,
  type CreateCurrency,
  type CreateManyCurrencyRequest,
  type CreateManyCurrencyResponse,
  CurrencyServiceService,
  type DeleteCurrencyRequest,
  type DeleteCurrencyResponse,
  type FindManyCurrencyResponse,
  type FindOneCurrencyResponse,
  type UpdateCurrencyRequest,
  type UpdateCurrencyResponse,
} from '@pimiento/backend-price-currency-grpc';
import { inject } from 'inversify';

import { PriceGrpcErrorFilter } from '../../../../errors/adapter/grpc/filters/PriceGrpcErrorFilter.js';

@Service(CurrencyServiceService)
@UseErrorFilter(PriceGrpcErrorFilter)
export class CurrencyGrpcService {
  readonly #currencyManagementInputPort: CurrencyManagementInputPort;

  constructor(
    @inject(CurrencyManagementInputPort)
    currencyManagementInputPort: CurrencyManagementInputPort,
  ) {
    this.#currencyManagementInputPort = currencyManagementInputPort;
  }

  @RPC('createMany')
  public async createMany(call: {
    request: CreateManyCurrencyRequest;
  }): Promise<CreateManyCurrencyResponse> {
    const currencies: Currency[] =
      await this.#currencyManagementInputPort.createMany(
        call.request.currencies.map(
          (currency: CreateCurrency): CurrencyToCreate =>
            this.#toCurrencyToCreate(currency),
        ),
      );

    return {
      currencies: currencies.map((currency: Currency): CurrencyMessage =>
        this.#toCurrencyMessage(currency),
      ),
    };
  }

  @RPC('delete')
  public async delete(call: {
    request: DeleteCurrencyRequest;
  }): Promise<DeleteCurrencyResponse> {
    await this.#currencyManagementInputPort.delete(call.request.id);

    return {};
  }

  @RPC('findMany')
  public async findMany(call: {
    request: CurrencyFindQueryMessage;
  }): Promise<FindManyCurrencyResponse> {
    const currencies: Currency[] =
      await this.#currencyManagementInputPort.findMany(
        this.#toCurrencyFindQuery(call.request),
      );

    return {
      currencies: currencies.map((currency: Currency): CurrencyMessage =>
        this.#toCurrencyMessage(currency),
      ),
    };
  }

  @RPC('findOne')
  public async findOne(call: {
    request: CurrencyFindQueryMessage;
  }): Promise<FindOneCurrencyResponse> {
    const currency: Currency | null =
      await this.#currencyManagementInputPort.findOne(
        this.#toCurrencyFindQuery(call.request),
      );

    if (currency === null) {
      return {};
    }

    return {
      currency: this.#toCurrencyMessage(currency),
    };
  }

  @RPC('update')
  public async update(call: {
    request: UpdateCurrencyRequest;
  }): Promise<UpdateCurrencyResponse> {
    const currency: Currency | null =
      await this.#currencyManagementInputPort.update(
        this.#toCurrencyToUpdate(call.request),
      );

    if (currency === null) {
      return {};
    }

    return {
      currency: this.#toCurrencyMessage(currency),
    };
  }

  #toCurrencyFindQuery(query: CurrencyFindQueryMessage): CurrencyFindQuery {
    return {
      filters: {
        codes: readRepeatedFilter(query.filters?.codes),
      },
    };
  }

  #toCurrencyMessage(currency: Currency): CurrencyMessage {
    return {
      code: currency.code,
      decimalDigits: currency.decimal_digits,
      id: currency.id,
      name: currency.name,
      nativeSymbol: currency.native_symbol,
      symbol: currency.symbol,
    };
  }

  #toCurrencyToCreate(currency: CreateCurrency): CurrencyToCreate {
    return {
      code: currency.code,
      decimal_digits: currency.decimalDigits,
      name: currency.name,
      native_symbol: currency.nativeSymbol,
      symbol: currency.symbol,
    };
  }

  #toCurrencyToUpdate(request: UpdateCurrencyRequest): CurrencyToUpdate {
    const currencyToUpdate: CurrencyToUpdate = {
      code: request.code,
    };

    if (request.decimalDigits !== undefined) {
      currencyToUpdate.decimal_digits = request.decimalDigits;
    }

    if (request.name !== undefined) {
      currencyToUpdate.name = request.name;
    }

    if (request.nativeSymbol !== undefined) {
      currencyToUpdate.native_symbol = request.nativeSymbol;
    }

    if (request.symbol !== undefined) {
      currencyToUpdate.symbol = request.symbol;
    }

    return currencyToUpdate;
  }
}
